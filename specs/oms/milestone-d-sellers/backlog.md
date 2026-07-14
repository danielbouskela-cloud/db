# Milestone D: Sellers - Task Backlog

Generated: 2025-12-01
Total Tasks: 7

---

## Summary

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 1 | Create sellers table migration | pending | Milestone A, C |
| 2 | Create Seller Server Actions | pending | 1 |
| 3 | Create Sellers List Component | pending | 2 |
| 4 | Create Seller Form Modal | pending | 2 |
| 5 | Create Sellers Page Route | pending | 3, 4 |
| 6 | Add Seller Seed Data | pending | 1 |
| 7 | Add E2E Tests for Sellers | pending | 5 |

---

## Task 1: Create sellers Table Migration

#### SQL Schema
```sql
CREATE TABLE IF NOT EXISTS public.sellers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  cnpj TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS
ALTER TABLE public.sellers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view sellers"
  ON public.sellers FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert sellers"
  ON public.sellers FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update sellers"
  ON public.sellers FOR UPDATE
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete sellers"
  ON public.sellers FOR DELETE
  USING (auth.uid() IS NOT NULL);

-- Indexes
CREATE INDEX idx_sellers_cnpj ON public.sellers(cnpj);
CREATE INDEX idx_sellers_name ON public.sellers(name);
```

#### Files
- `supabase/migrations/[timestamp]_create_sellers.sql`

---

## Task 2: Create Seller Server Actions

#### Actions
- `getSellers(search?: string)` - List with optional search
- `getSellerById(id: string)` - Single seller
- `createSeller(data)` - Create new
- `updateSeller(id, data)` - Update existing
- `deleteSeller(id)` - Delete

#### Files
- `src/actions/sellers.ts`

---

## Task 3: Create Sellers List Component

#### Features
- Table with columns: Name, CNPJ, Email, Phone, Actions
- Search input
- Action menu (Edit, Delete)
- Empty state
- Loading skeleton

#### Files
- `src/components/features/sellers/sellers-list.tsx`

---

## Task 4: Create Seller Form Modal

#### Fields
- Razão Social (name) - required
- CNPJ - required, masked, validated
- Email - required, validated
- Telefone - optional, masked

#### Files
- `src/components/features/sellers/seller-form-modal.tsx`

---

## Task 5: Create Sellers Page Route

#### Files
- `src/app/(protected)/vendedores/page.tsx`
- `src/app/(protected)/vendedores/page-client.tsx`

---

## Task 6: Add Seller Seed Data

```sql
INSERT INTO public.sellers (name, cnpj, email, phone) VALUES
  ('Distribuidora Alimentos SA', '55.666.777/0001-88', 'vendas@distribuidora.com.br', '(11) 3333-0001'),
  ('Atacado Central LTDA', '22.333.444/0001-55', 'comercial@atacadocentral.com.br', '(11) 3333-0002');
```

#### Files
- `supabase/seed.sql` (append)

---

## Task 7: Add E2E Tests

#### Test Cases
- Navigate to /vendedores
- View list of sellers
- Create new seller
- Edit existing seller
- Delete seller with confirmation

#### Files
- `tests/sellers.spec.ts`

