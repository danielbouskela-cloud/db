-- ============================================
-- ORDER STATUS ENUM
-- ============================================

DO $$ BEGIN
  CREATE TYPE order_status AS ENUM (
    'not_started',
    'in_progress',
    'confirmed_by_seller',
    'in_delivery',
    'delivered',
    'canceled'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- ORDERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  seller_id UUID NOT NULL REFERENCES public.sellers(id) ON DELETE RESTRICT,
  analyst_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  status order_status NOT NULL DEFAULT 'not_started',
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  shipping DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  delivery_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.orders IS 'Pedidos do marketplace';

-- Índices
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_code ON public.orders(code);
CREATE INDEX IF NOT EXISTS idx_orders_client ON public.orders(client_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller ON public.orders(seller_id);
CREATE INDEX IF NOT EXISTS idx_orders_analyst ON public.orders(analyst_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_delivery_date ON public.orders(delivery_date);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

-- Trigger updated_at
DROP TRIGGER IF EXISTS orders_updated_at ON public.orders;
CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- ORDER ITEMS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.order_items IS 'Itens dos pedidos';

-- Índices
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON public.order_items(product_id);

-- ============================================
-- FUNCTION TO GENERATE ORDER CODE
-- ============================================

CREATE OR REPLACE FUNCTION public.generate_order_code()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_count INTEGER;
  v_code TEXT;
BEGIN
  SELECT COUNT(*) + 1 INTO v_count FROM public.orders;
  v_code := 'PED' || LPAD(v_count::TEXT, 6, '0');
  NEW.code := v_code;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS orders_generate_code ON public.orders;
CREATE TRIGGER orders_generate_code
  BEFORE INSERT ON public.orders
  FOR EACH ROW
  WHEN (NEW.code IS NULL OR NEW.code = '')
  EXECUTE FUNCTION public.generate_order_code();

-- ============================================
-- FUNCTION TO UPDATE ORDER TOTALS
-- ============================================

CREATE OR REPLACE FUNCTION public.update_order_totals()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_subtotal DECIMAL(10,2);
BEGIN
  SELECT COALESCE(SUM(total), 0) INTO v_subtotal
  FROM public.order_items
  WHERE order_id = COALESCE(NEW.order_id, OLD.order_id);
  
  UPDATE public.orders
  SET 
    subtotal = v_subtotal,
    total = v_subtotal + shipping
  WHERE id = COALESCE(NEW.order_id, OLD.order_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS order_items_update_totals ON public.order_items;
CREATE TRIGGER order_items_update_totals
  AFTER INSERT OR UPDATE OR DELETE ON public.order_items
  FOR EACH ROW EXECUTE FUNCTION public.update_order_totals();

-- ============================================
-- AUDIT TRIGGER FOR ORDERS
-- ============================================

CREATE OR REPLACE FUNCTION public.audit_orders()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_action audit_action;
  v_changes JSONB := '{}';
  v_user_id UUID;
BEGIN
  BEGIN
    v_user_id := auth.uid();
  EXCEPTION WHEN OTHERS THEN
    v_user_id := NULL;
  END;

  IF TG_OP = 'INSERT' THEN
    v_action := 'create';
    PERFORM public.log_audit_event('order'::entity_type, NEW.id, v_action, v_user_id, NULL, to_jsonb(NEW), '{}'::JSONB);
  ELSIF TG_OP = 'UPDATE' THEN
    -- Check if status changed
    IF OLD.status IS DISTINCT FROM NEW.status THEN
      v_action := 'status_change';
      v_changes := jsonb_build_object('status', jsonb_build_object('from', OLD.status, 'to', NEW.status));
    ELSE
      v_action := 'update';
      IF OLD.notes IS DISTINCT FROM NEW.notes THEN
        v_changes := v_changes || jsonb_build_object('notes', jsonb_build_object('from', OLD.notes, 'to', NEW.notes));
      END IF;
      IF OLD.delivery_date IS DISTINCT FROM NEW.delivery_date THEN
        v_changes := v_changes || jsonb_build_object('delivery_date', jsonb_build_object('from', OLD.delivery_date, 'to', NEW.delivery_date));
      END IF;
      IF OLD.analyst_id IS DISTINCT FROM NEW.analyst_id THEN
        v_changes := v_changes || jsonb_build_object('analyst_id', jsonb_build_object('from', OLD.analyst_id, 'to', NEW.analyst_id));
      END IF;
    END IF;
    
    IF v_changes != '{}' THEN
      PERFORM public.log_audit_event('order'::entity_type, NEW.id, v_action, v_user_id, to_jsonb(OLD), to_jsonb(NEW), v_changes);
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    v_action := 'delete';
    PERFORM public.log_audit_event('order'::entity_type, OLD.id, v_action, v_user_id, to_jsonb(OLD), NULL, '{}'::JSONB);
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS audit_orders_trigger ON public.orders;
CREATE TRIGGER audit_orders_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.audit_orders();

-- ============================================
-- ROW LEVEL SECURITY - ORDERS
-- ============================================

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view orders"
  ON public.orders FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert orders"
  ON public.orders FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins, analysts, and assigned users can update orders"
  ON public.orders FOR UPDATE TO authenticated
  USING (
    analyst_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  );

CREATE POLICY "Only admins can delete orders"
  ON public.orders FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- ROW LEVEL SECURITY - ORDER ITEMS
-- ============================================

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view order items"
  ON public.order_items FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert order items"
  ON public.order_items FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins and analysts can update order items"
  ON public.order_items FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  );

CREATE POLICY "Only admins can delete order items"
  ON public.order_items FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

