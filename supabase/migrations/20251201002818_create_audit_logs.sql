-- ============================================
-- AUDIT LOGS TABLE
-- ============================================
-- Infrastructure for tracking all entity changes in the OMS.
-- This table should be created FIRST as other entities will reference it.
--
-- Usage: All Server Actions should call createAuditLog() after mutations.

-- Create the audit_logs table
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,      -- 'user', 'seller', 'product', 'client', 'order'
  entity_id UUID NOT NULL,
  action TEXT NOT NULL,           -- 'create', 'update', 'delete', 'status_change'
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,  -- NULL for system actions
  old_data JSONB,                 -- Previous state (for updates/deletes)
  new_data JSONB,                 -- New state (for creates/updates)
  details TEXT,                   -- Human-readable description
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Table comment
COMMENT ON TABLE public.audit_logs IS 'Audit trail for all entity changes in OMS';

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view all audit logs
CREATE POLICY "Authenticated users can view audit_logs"
  ON public.audit_logs
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Policy: Authenticated users can insert audit logs
CREATE POLICY "Authenticated users can insert audit_logs"
  ON public.audit_logs
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Note: No UPDATE or DELETE policies - audit logs are immutable

-- ============================================
-- INDEXES
-- ============================================

-- Index for querying by entity (most common use case)
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity 
  ON public.audit_logs(entity_type, entity_id);

-- Index for querying by user
CREATE INDEX IF NOT EXISTS idx_audit_logs_user 
  ON public.audit_logs(user_id);

-- Index for chronological queries (newest first)
CREATE INDEX IF NOT EXISTS idx_audit_logs_created 
  ON public.audit_logs(created_at DESC);

-- Index for filtering by action type
CREATE INDEX IF NOT EXISTS idx_audit_logs_action 
  ON public.audit_logs(action);

