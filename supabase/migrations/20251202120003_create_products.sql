-- Products Table
-- Migration: Create products table for OMS marketplace
--
-- Fields:
-- - Product name, SKU (unique)
-- - Category
-- - Seller (FK)
-- - Price, unit, stock
-- - Status (active, inactive, out_of_stock)
-- - Description, image URL

-- ============================================
-- PRODUCT STATUS ENUM
-- ============================================

DO $$ BEGIN
  CREATE TYPE product_status AS ENUM ('active', 'inactive', 'out_of_stock');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- PRODUCTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  sku TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  seller_id UUID NOT NULL REFERENCES public.sellers(id) ON DELETE RESTRICT,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  unit TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  status product_status NOT NULL DEFAULT 'active',
  description TEXT,
  image_url TEXT,
  created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Comment explaining the table purpose
COMMENT ON TABLE public.products IS 'Product catalogue for marketplace';
COMMENT ON COLUMN public.products.sku IS 'Stock Keeping Unit (unique identifier)';
COMMENT ON COLUMN public.products.status IS 'active = available, inactive = disabled, out_of_stock = no inventory';

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);
CREATE INDEX IF NOT EXISTS idx_products_seller_id ON public.products(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_products_created_by ON public.products(created_by);

-- ============================================
-- TRIGGER FOR updated_at
-- ============================================

DROP TRIGGER IF EXISTS products_updated_at ON public.products;
CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- TRIGGER FOR AUTO STATUS UPDATE (based on stock)
-- ============================================

CREATE OR REPLACE FUNCTION public.update_product_status_from_stock()
RETURNS TRIGGER AS $$
BEGIN
  -- If stock is 0 and status is active, change to out_of_stock
  IF NEW.stock = 0 AND NEW.status = 'active' THEN
    NEW.status = 'out_of_stock';
  END IF;
  
  -- If stock > 0 and status is out_of_stock, change to active
  IF NEW.stock > 0 AND NEW.status = 'out_of_stock' THEN
    NEW.status = 'active';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS products_auto_status_update ON public.products;
CREATE TRIGGER products_auto_status_update
  BEFORE INSERT OR UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_product_status_from_stock();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view all products
CREATE POLICY "Authenticated users can view products"
  ON public.products
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Policy: Users with write access (admin, analyst) can insert products
CREATE POLICY "Writers can insert products"
  ON public.products
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  );

-- Policy: Users with write access can update products
CREATE POLICY "Writers can update products"
  ON public.products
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

-- Policy: Only admins can delete products
CREATE POLICY "Admins can delete products"
  ON public.products
  FOR DELETE
  USING (public.is_admin());

