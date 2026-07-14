-- Audit Logs Table
-- Migration: Create generic audit trail for all entities
--
-- Tracks all changes (create, update, delete, status_change) across:
-- - Orders
-- - Clients
-- - Sellers
-- - Products
-- - Users

-- ============================================
-- AUDIT ACTION ENUM
-- ============================================

DO $$ BEGIN
  CREATE TYPE audit_action AS ENUM ('create', 'update', 'delete', 'status_change');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- AUDIT ENTITY ENUM
-- ============================================

DO $$ BEGIN
  CREATE TYPE audit_entity AS ENUM ('order', 'client', 'seller', 'product', 'user');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- AUDIT LOGS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type audit_entity NOT NULL,
  entity_id UUID NOT NULL,
  action audit_action NOT NULL,
  changed_by UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE RESTRICT,
  old_values JSONB,
  new_values JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.audit_logs IS 'Generic audit trail for all entity changes';
COMMENT ON COLUMN public.audit_logs.old_values IS 'Previous values (JSON)';
COMMENT ON COLUMN public.audit_logs.new_values IS 'New values (JSON)';

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity_type ON public.audit_logs(entity_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity_id ON public.audit_logs(entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_changed_by ON public.audit_logs(changed_by);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity_composite ON public.audit_logs(entity_type, entity_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view audit logs
CREATE POLICY "Authenticated users can view audit logs"
  ON public.audit_logs
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Note: Audit logs are INSERT-only (no UPDATE or DELETE policies)
-- Triggers will handle inserts automatically

