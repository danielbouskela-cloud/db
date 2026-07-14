-- ============================================
-- SELLERS TABLE
-- ============================================
-- Stores seller/supplier information for the OMS.

-- Create the sellers table
CREATE TABLE IF NOT EXISTS public.sellers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  cnpj TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Table comment
COMMENT ON TABLE public.sellers IS 'Sellers/Suppliers for the OMS';

-- ============================================
-- TRIGGER FOR updated_at
-- ============================================

DROP TRIGGER IF EXISTS sellers_updated_at ON public.sellers;
CREATE TRIGGER sellers_updated_at
  BEFORE UPDATE ON public.sellers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.sellers ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view active sellers
CREATE POLICY "Authenticated users can view sellers"
  ON public.sellers
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Policy: Authenticated users can insert sellers
CREATE POLICY "Authenticated users can insert sellers"
  ON public.sellers
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Policy: Authenticated users can update sellers
CREATE POLICY "Authenticated users can update sellers"
  ON public.sellers
  FOR UPDATE
  USING (auth.uid() IS NOT NULL);

-- Policy: Only admins can delete sellers
CREATE POLICY "Admins can delete sellers"
  ON public.sellers
  FOR DELETE
  USING (public.is_admin());

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_sellers_cnpj ON public.sellers(cnpj);
CREATE INDEX IF NOT EXISTS idx_sellers_name ON public.sellers(name);
CREATE INDEX IF NOT EXISTS idx_sellers_is_active ON public.sellers(is_active);

