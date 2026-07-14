# Milestone E: Products - Task Backlog

Generated: 2025-12-01
Total Tasks: 7

---

## Summary

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 1 | Create products table migration | pending | Milestone A, C |
| 2 | Create Product Server Actions | pending | 1 |
| 3 | Create Products List Component | pending | 2 |
| 4 | Create Product Form Modal | pending | 2 |
| 5 | Create Products Page Route | pending | 3, 4 |
| 6 | Add Product Seed Data | pending | 1 |
| 7 | Add E2E Tests for Products | pending | 5 |

---

## Task 1: Create products Table Migration

#### SQL Schema
```sql
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  sku TEXT UNIQUE NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS (same pattern as sellers)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view products"
  ON public.products FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert products"
  ON public.products FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update products"
  ON public.products FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can delete products"
  ON public.products FOR DELETE USING (auth.uid() IS NOT NULL);

-- Indexes
CREATE INDEX idx_products_sku ON public.products(sku);
CREATE INDEX idx_products_category ON public.products(category);
```

#### Files
- `supabase/migrations/[timestamp]_create_products.sql`

---

## Task 2: Create Product Server Actions

#### Actions
- `getProducts(search?, category?)` - List with filters
- `getProductById(id)` - Single product
- `createProduct(data)` - Create new
- `updateProduct(id, data)` - Update
- `deleteProduct(id)` - Delete

#### Files
- `src/actions/products.ts`

---

## Task 3: Create Products List Component

#### Features
- Table: Name, SKU, Category, Price, Stock, Actions
- Search input
- Category filter dropdown
- Stock badge (success >50, warning >10, critical ≤10)
- Action menu
- Empty state

#### Files
- `src/components/features/products/products-list.tsx`

---

## Task 4: Create Product Form Modal

#### Fields
- Nome do produto - required
- SKU - required, uppercase
- Categoria - required, dropdown
- Preço (R$) - required, number
- Estoque inicial - required, number

#### Categories
- Grãos, Óleos, Açúcares, Massas, Farinhas, Laticínios, Bebidas

#### Files
- `src/components/features/products/product-form-modal.tsx`

---

## Task 5: Create Products Page Route

#### Files
- `src/app/(protected)/produtos/page.tsx`
- `src/app/(protected)/produtos/page-client.tsx`

---

## Task 6: Add Product Seed Data

```sql
INSERT INTO public.products (name, sku, price, quantity, category) VALUES
  ('Arroz Tipo 1 5kg', 'ARR-001', 24.90, 150, 'Grãos'),
  ('Feijão Carioca 1kg', 'FEJ-001', 8.50, 200, 'Grãos'),
  ('Óleo de Soja 900ml', 'OLE-001', 7.90, 80, 'Óleos'),
  ('Açúcar Refinado 1kg', 'ACU-001', 4.50, 300, 'Açúcares'),
  ('Macarrão Espaguete 500g', 'MAC-001', 3.90, 250, 'Massas'),
  ('Farinha de Trigo 1kg', 'FAR-001', 5.20, 180, 'Farinhas');
```

#### Files
- `supabase/seed.sql` (append)

---

## Task 7: Add E2E Tests

#### Test Cases
- Navigate to /produtos
- View product list
- Filter by category
- Create new product
- Edit existing product
- Delete product

#### Files
- `tests/products.spec.ts`

