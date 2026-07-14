# Milestone F: Clients - Task Backlog

Generated: 2025-12-01
Total Tasks: 7

---

## Summary

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 1 | Create clients table migration | pending | Milestone A, C |
| 2 | Create Client Server Actions | pending | 1 |
| 3 | Create Clients List Component | pending | 2 |
| 4 | Create Client Form Modal | pending | 2 |
| 5 | Create Clients Page Route | pending | 3, 4 |
| 6 | Add Client Seed Data | pending | 1 |
| 7 | Add E2E Tests for Clients | pending | 5 |

---

## Task 1: Create clients Table Migration

#### SQL Schema
```sql
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  cnpj TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view clients"
  ON public.clients FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert clients"
  ON public.clients FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update clients"
  ON public.clients FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can delete clients"
  ON public.clients FOR DELETE USING (auth.uid() IS NOT NULL);

-- Indexes
CREATE INDEX idx_clients_cnpj ON public.clients(cnpj);
CREATE INDEX idx_clients_name ON public.clients(name);
```

#### Files
- `supabase/migrations/[timestamp]_create_clients.sql`

---

## Task 2: Create Client Server Actions

#### Actions
- `getClients(search?)` - List with search
- `getClientById(id)` - Single client
- `createClient(data)` - Create new
- `updateClient(id, data)` - Update
- `deleteClient(id)` - Delete

#### Files
- `src/actions/clients.ts`

---

## Task 3: Create Clients List Component

#### Features
- Table: Name, CNPJ, Email, Phone, Address (truncated), Actions
- Search input
- Action menu
- Empty state

#### Files
- `src/components/features/clients/clients-list.tsx`

---

## Task 4: Create Client Form Modal

#### Fields
- Nome da empresa - required
- CNPJ - required, masked, validated
- Email - required, validated
- Telefone - optional, masked
- Endereço completo - optional

#### Files
- `src/components/features/clients/client-form-modal.tsx`

---

## Task 5: Create Clients Page Route

#### Files
- `src/app/(protected)/clientes/page.tsx`
- `src/app/(protected)/clientes/page-client.tsx`

---

## Task 6: Add Client Seed Data

```sql
INSERT INTO public.clients (name, cnpj, email, phone, address) VALUES
  ('Restaurante Sabor & Arte', '12.345.678/0001-90', 'contato@saborarte.com.br', '(11) 99999-0001', 'Rua das Flores, 123 - São Paulo, SP'),
  ('Padaria Pão Dourado', '98.765.432/0001-10', 'contato@paodourado.com.br', '(11) 99999-0002', 'Av. Brasil, 456 - São Paulo, SP'),
  ('Lanchonete Express', '11.222.333/0001-44', 'contato@lanchonete.com.br', '(11) 99999-0003', 'Rua Augusta, 789 - São Paulo, SP');
```

#### Files
- `supabase/seed.sql` (append)

---

## Task 7: Add E2E Tests

#### Test Cases
- Navigate to /clientes
- View client list
- Search clients
- Create new client
- Edit existing client
- Delete client

#### Files
- `tests/clients.spec.ts`

