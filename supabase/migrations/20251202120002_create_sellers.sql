-- Sellers Table
-- Migration: Create sellers/suppliers table for OMS marketplace
--
-- Fields:
-- - Corporate name (razão social)
-- - Trade name (nome fantasia)
-- - CNPJ
-- - Contact info (email, phone)
-- - Address (street, city, state)
-- - Status (active/inactive/pending)

-- ============================================
-- SELLER STATUS ENUM
-- ============================================

DO $$ BEGIN
  CREATE TYPE seller_status AS ENUM ('active', 'inactive', 'pending');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- SELLERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.sellers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  corporate_name TEXT NOT NULL,
  trade_name TEXT NOT NULL,
  cnpj TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  city TEXT,
  state CHAR(2),
  status seller_status NOT NULL DEFAULT 'pending',
  rating NUMERIC(3,2) CHECK (rating >= 0 AND rating <= 5),
  created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Comment explaining the table purpose
COMMENT ON TABLE public.sellers IS 'Marketplace sellers/suppliers';
COMMENT ON COLUMN public.sellers.corporate_name IS 'Legal company name (razão social)';
COMMENT ON COLUMN public.sellers.trade_name IS 'Brand/trade name (nome fantasia)';
COMMENT ON COLUMN public.sellers.cnpj IS 'Brazilian company ID (unique)';
COMMENT ON COLUMN public.sellers.status IS 'pending = awaiting approval, active = can sell, inactive = suspended';

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_sellers_cnpj ON public.sellers(cnpj);
CREATE INDEX IF NOT EXISTS idx_sellers_status ON public.sellers(status);
CREATE INDEX IF NOT EXISTS idx_sellers_trade_name ON public.sellers(trade_name);
CREATE INDEX IF NOT EXISTS idx_sellers_created_by ON public.sellers(created_by);
CREATE INDEX IF NOT EXISTS idx_sellers_rating ON public.sellers(rating);

-- ============================================
-- TRIGGER FOR updated_at
-- ============================================

DROP TRIGGER IF EXISTS sellers_updated_at ON public.sellers;
CREATE TRIGGER sellers_updated_at
  BEFORE UPDATE ON public.sellers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS
ALTER TABLE public.sellers ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view all sellers
CREATE POLICY "Authenticated users can view sellers"
  ON public.sellers
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Policy: Users with write access (admin, analyst) can insert sellers
CREATE POLICY "Writers can insert sellers"
  ON public.sellers
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  );

-- Policy: Users with write access can update sellers
CREATE POLICY "Writers can update sellers"
  ON public.sellers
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

-- Policy: Only admins can delete sellers
CREATE POLICY "Admins can delete sellers"
  ON public.sellers
  FOR DELETE
  USING (public.is_admin());

