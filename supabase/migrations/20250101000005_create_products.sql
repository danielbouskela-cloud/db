-- ============================================
-- PRODUCTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  sku TEXT NOT NULL,
  category TEXT,
  price DECIMAL(10,2) NOT NULL,
  unit TEXT NOT NULL DEFAULT 'unidade',
  stock INTEGER NOT NULL DEFAULT 0,
  seller_id UUID NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
  image_url TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.products IS 'Catálogo de produtos';

-- Índices
CREATE INDEX IF NOT EXISTS idx_products_name ON public.products(name);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_seller ON public.products(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(active);
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);

-- Trigger updated_at
DROP TRIGGER IF EXISTS products_updated_at ON public.products;
CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- AUDIT TRIGGER
-- ============================================

CREATE OR REPLACE FUNCTION public.audit_products()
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
    PERFORM public.log_audit_event('product'::entity_type, NEW.id, v_action, v_user_id, NULL, to_jsonb(NEW), '{}'::JSONB);
  ELSIF TG_OP = 'UPDATE' THEN
    v_action := 'update';
    IF OLD.name IS DISTINCT FROM NEW.name THEN
      v_changes := v_changes || jsonb_build_object('name', jsonb_build_object('from', OLD.name, 'to', NEW.name));
    END IF;
    IF OLD.price IS DISTINCT FROM NEW.price THEN
      v_changes := v_changes || jsonb_build_object('price', jsonb_build_object('from', OLD.price, 'to', NEW.price));
    END IF;
    IF OLD.stock IS DISTINCT FROM NEW.stock THEN
      v_changes := v_changes || jsonb_build_object('stock', jsonb_build_object('from', OLD.stock, 'to', NEW.stock));
    END IF;
    IF OLD.active IS DISTINCT FROM NEW.active THEN
      v_changes := v_changes || jsonb_build_object('active', jsonb_build_object('from', OLD.active, 'to', NEW.active));
    END IF;
    
    IF v_changes != '{}' THEN
      PERFORM public.log_audit_event('product'::entity_type, NEW.id, v_action, v_user_id, to_jsonb(OLD), to_jsonb(NEW), v_changes);
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    v_action := 'delete';
    PERFORM public.log_audit_event('product'::entity_type, OLD.id, v_action, v_user_id, to_jsonb(OLD), NULL, '{}'::JSONB);
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS audit_products_trigger ON public.products;
CREATE TRIGGER audit_products_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.audit_products();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view products"
  ON public.products FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and analysts can insert products"
  ON public.products FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  );

CREATE POLICY "Admins and analysts can update products"
  ON public.products FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  );

CREATE POLICY "Only admins can delete products"
  ON public.products FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

