-- ============================================
-- SELLERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.sellers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  cnpj TEXT,
  category TEXT,
  rating DECIMAL(2,1) DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.sellers IS 'Vendedores/fornecedores do marketplace';

-- Índices
CREATE INDEX IF NOT EXISTS idx_sellers_name ON public.sellers(name);
CREATE INDEX IF NOT EXISTS idx_sellers_category ON public.sellers(category);
CREATE INDEX IF NOT EXISTS idx_sellers_active ON public.sellers(active);
CREATE UNIQUE INDEX IF NOT EXISTS idx_sellers_email ON public.sellers(email);
CREATE UNIQUE INDEX IF NOT EXISTS idx_sellers_cnpj ON public.sellers(cnpj) WHERE cnpj IS NOT NULL;

-- Trigger updated_at
DROP TRIGGER IF EXISTS sellers_updated_at ON public.sellers;
CREATE TRIGGER sellers_updated_at
  BEFORE UPDATE ON public.sellers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- AUDIT TRIGGER
-- ============================================

CREATE OR REPLACE FUNCTION public.audit_sellers()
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
    PERFORM public.log_audit_event('seller'::entity_type, NEW.id, v_action, v_user_id, NULL, to_jsonb(NEW), '{}'::JSONB);
  ELSIF TG_OP = 'UPDATE' THEN
    v_action := 'update';
    IF OLD.name IS DISTINCT FROM NEW.name THEN
      v_changes := v_changes || jsonb_build_object('name', jsonb_build_object('from', OLD.name, 'to', NEW.name));
    END IF;
    IF OLD.email IS DISTINCT FROM NEW.email THEN
      v_changes := v_changes || jsonb_build_object('email', jsonb_build_object('from', OLD.email, 'to', NEW.email));
    END IF;
    IF OLD.rating IS DISTINCT FROM NEW.rating THEN
      v_changes := v_changes || jsonb_build_object('rating', jsonb_build_object('from', OLD.rating, 'to', NEW.rating));
    END IF;
    IF OLD.active IS DISTINCT FROM NEW.active THEN
      v_changes := v_changes || jsonb_build_object('active', jsonb_build_object('from', OLD.active, 'to', NEW.active));
    END IF;
    
    IF v_changes != '{}' THEN
      PERFORM public.log_audit_event('seller'::entity_type, NEW.id, v_action, v_user_id, to_jsonb(OLD), to_jsonb(NEW), v_changes);
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    v_action := 'delete';
    PERFORM public.log_audit_event('seller'::entity_type, OLD.id, v_action, v_user_id, to_jsonb(OLD), NULL, '{}'::JSONB);
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS audit_sellers_trigger ON public.sellers;
CREATE TRIGGER audit_sellers_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.sellers
  FOR EACH ROW EXECUTE FUNCTION public.audit_sellers();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.sellers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view sellers"
  ON public.sellers FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and analysts can insert sellers"
  ON public.sellers FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  );

CREATE POLICY "Admins and analysts can update sellers"
  ON public.sellers FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  );

CREATE POLICY "Only admins can delete sellers"
  ON public.sellers FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

