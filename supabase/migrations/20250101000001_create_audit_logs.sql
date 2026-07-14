-- ============================================
-- AUDIT LOGS TABLE
-- ============================================
-- Sistema de auditoria para rastrear todas as alterações

-- Enum para tipos de entidade
DO $$ BEGIN
  CREATE TYPE entity_type AS ENUM ('order', 'client', 'seller', 'product', 'user');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Enum para tipos de ação
DO $$ BEGIN
  CREATE TYPE audit_action AS ENUM ('create', 'update', 'delete', 'status_change');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Tabela de audit logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type entity_type NOT NULL,
  entity_id UUID NOT NULL,
  action audit_action NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  old_data JSONB,
  new_data JSONB,
  changes JSONB NOT NULL DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Comentário
COMMENT ON TABLE public.audit_logs IS 'Registro de auditoria de todas as alterações no sistema';

-- Índices para consultas frequentes
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Todos os usuários autenticados podem visualizar logs
CREATE POLICY "Authenticated users can view audit logs"
  ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (true);

-- Apenas o sistema (service role) pode inserir logs
CREATE POLICY "System can insert audit logs"
  ON public.audit_logs
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Ninguém pode atualizar ou deletar logs (imutável)
-- Não criamos políticas para UPDATE ou DELETE

-- ============================================
-- FUNÇÃO PARA REGISTRAR AUDIT LOG
-- ============================================

CREATE OR REPLACE FUNCTION public.log_audit_event(
  p_entity_type entity_type,
  p_entity_id UUID,
  p_action audit_action,
  p_user_id UUID,
  p_old_data JSONB DEFAULT NULL,
  p_new_data JSONB DEFAULT NULL,
  p_changes JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_audit_id UUID;
BEGIN
  INSERT INTO public.audit_logs (
    entity_type,
    entity_id,
    action,
    user_id,
    old_data,
    new_data,
    changes
  ) VALUES (
    p_entity_type,
    p_entity_id,
    p_action,
    p_user_id,
    p_old_data,
    p_new_data,
    p_changes
  )
  RETURNING id INTO v_audit_id;
  
  RETURN v_audit_id;
END;
$$;

