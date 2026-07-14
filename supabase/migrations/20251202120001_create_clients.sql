-- Clients Table
-- Migration: Create clients table for OMS marketplace
--
-- Fields:
-- - Corporate name (razão social)
-- - Trade name (nome fantasia)
-- - CNPJ
-- - Contact info (email, phone)
-- - Address (street, city, state)
-- - Status (active/inactive)

-- ============================================
-- CLIENT STATUS ENUM
-- ============================================

DO $$ BEGIN
  CREATE TYPE client_status AS ENUM ('active', 'inactive');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- CLIENTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  corporate_name TEXT NOT NULL,
  trade_name TEXT NOT NULL,
  cnpj TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  city TEXT,
  state CHAR(2),
  status client_status NOT NULL DEFAULT 'active',
  created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Comment explaining the table purpose
COMMENT ON TABLE public.clients IS 'Marketplace clients (buyers)';
COMMENT ON COLUMN public.clients.corporate_name IS 'Legal company name (razão social)';
COMMENT ON COLUMN public.clients.trade_name IS 'Brand/trade name (nome fantasia)';
COMMENT ON COLUMN public.clients.cnpj IS 'Brazilian company ID (unique)';

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_clients_cnpj ON public.clients(cnpj);
CREATE INDEX IF NOT EXISTS idx_clients_status ON public.clients(status);
CREATE INDEX IF NOT EXISTS idx_clients_trade_name ON public.clients(trade_name);
CREATE INDEX IF NOT EXISTS idx_clients_created_by ON public.clients(created_by);

-- ============================================
-- TRIGGER FOR updated_at
-- ============================================

DROP TRIGGER IF EXISTS clients_updated_at ON public.clients;
CREATE TRIGGER clients_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view all clients
CREATE POLICY "Authenticated users can view clients"
  ON public.clients
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Policy: Users with write access (admin, analyst) can insert clients
CREATE POLICY "Writers can insert clients"
  ON public.clients
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  );

-- Policy: Users with write access can update clients
CREATE POLICY "Writers can update clients"
  ON public.clients
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  );

-- Policy: Only admins can delete clients (soft delete via status is preferred)
CREATE POLICY "Admins can delete clients"
  ON public.clients
  FOR DELETE
  USING (public.is_admin());

