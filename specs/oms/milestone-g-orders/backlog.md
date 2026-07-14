# Milestone G: Orders - Task Backlog

Generated: 2025-12-01
Total Tasks: 11

**Note**: Audit infrastructure is provided by Milestone A. Server Actions will use `createAuditLog()` from `src/lib/audit.ts`.

---

## Summary

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 1 | Create orders and order_items migration | pending | Milestones A, D, E, F |
| 2 | Create Order Status Enum (TypeScript) | pending | 1 |
| 3 | Create Order Server Actions (with audit) | pending | 1 |
| 4 | Create Orders List Component | pending | 3 |
| 5 | Create Orders Kanban Component | pending | 3, 6 |
| 6 | Create Order Card Component | pending | 3 |
| 7 | Create Order Detail Modal | pending | 3 |
| 8 | Create Order Form Modal | pending | 3 |
| 9 | Create Orders Page Route | pending | 4, 5, 7, 8 |
| 10 | Add Order Seed Data | pending | 1 |
| 11 | Add E2E Tests for Orders | pending | 9 |

---

## Task 1: Create orders and order_items Migration

#### SQL Schema
```sql
-- Order status enum
DO $$ BEGIN
  CREATE TYPE order_status AS ENUM (
    'not_started',
    'in_progress', 
    'confirmed_by_seller',
    'in_delivery',
    'delivered',
    'canceled'
  );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- Orders table
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  status order_status NOT NULL DEFAULT 'not_started',
  client_id UUID NOT NULL REFERENCES public.clients(id),
  seller_id UUID NOT NULL REFERENCES public.sellers(id),
  operator_id UUID NOT NULL REFERENCES auth.users(id),
  delivery_date DATE,
  notes TEXT,
  total NUMERIC(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Order items table
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  quantity INTEGER NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL,
  total_price NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS for orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view orders"
  ON public.orders FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert orders"
  ON public.orders FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update orders"
  ON public.orders FOR UPDATE USING (auth.uid() IS NOT NULL);

-- RLS for order_items
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view order_items"
  ON public.order_items FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert order_items"
  ON public.order_items FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update order_items"
  ON public.order_items FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can delete order_items"
  ON public.order_items FOR DELETE USING (auth.uid() IS NOT NULL);

-- Indexes
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_client ON public.orders(client_id);
CREATE INDEX idx_orders_seller ON public.orders(seller_id);
CREATE INDEX idx_orders_delivery_date ON public.orders(delivery_date);
CREATE INDEX idx_orders_code ON public.orders(code);
CREATE INDEX idx_order_items_order ON public.order_items(order_id);

-- Function to generate order code
CREATE OR REPLACE FUNCTION public.generate_order_code()
RETURNS TRIGGER AS $$
DECLARE
  year_part TEXT;
  seq_num INTEGER;
BEGIN
  year_part := TO_CHAR(NOW(), 'YYYY');
  SELECT COALESCE(MAX(CAST(SUBSTRING(code FROM 10 FOR 3) AS INTEGER)), 0) + 1
  INTO seq_num
  FROM public.orders
  WHERE code LIKE 'PED-' || year_part || '-%';
  
  NEW.code := 'PED-' || year_part || '-' || LPAD(seq_num::TEXT, 3, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for auto-generating order code
DROP TRIGGER IF EXISTS generate_order_code_trigger ON public.orders;
CREATE TRIGGER generate_order_code_trigger
  BEFORE INSERT ON public.orders
  FOR EACH ROW
  WHEN (NEW.code IS NULL)
  EXECUTE FUNCTION public.generate_order_code();

-- Function to update order total
CREATE OR REPLACE FUNCTION public.update_order_total()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.orders
  SET total = (
    SELECT COALESCE(SUM(total_price), 0)
    FROM public.order_items
    WHERE order_id = COALESCE(NEW.order_id, OLD.order_id)
  ),
  updated_at = NOW()
  WHERE id = COALESCE(NEW.order_id, OLD.order_id);
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger for auto-updating order total
DROP TRIGGER IF EXISTS update_order_total_trigger ON public.order_items;
CREATE TRIGGER update_order_total_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.order_items
  FOR EACH ROW
  EXECUTE FUNCTION public.update_order_total();
```

#### Files
- `supabase/migrations/[timestamp]_create_orders.sql`

---

## Task 2: Create audit_logs Migration

```sql
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  action TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  old_data JSONB,
  new_data JSONB,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view audit_logs"
  ON public.audit_logs FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert audit_logs"
  ON public.audit_logs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE INDEX idx_audit_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_created ON public.audit_logs(created_at DESC);
```

#### Files
- `supabase/migrations/[timestamp]_create_audit_logs.sql`

---

## Task 3: Create Order Status Enum (TypeScript)

```typescript
// src/types/orders.ts
export type OrderStatus = 
  | 'not_started'
  | 'in_progress'
  | 'confirmed_by_seller'
  | 'in_delivery'
  | 'delivered'
  | 'canceled';

export const ORDER_STATUS_CONFIG: Record<OrderStatus, {
  label: string;
  variant: 'info' | 'caution' | 'warning' | 'success' | 'critical';
  nextStates: OrderStatus[];
}> = {
  not_started: {
    label: 'Não iniciado',
    variant: 'info',
    nextStates: ['in_progress', 'canceled'],
  },
  in_progress: {
    label: 'Em andamento',
    variant: 'caution',
    nextStates: ['confirmed_by_seller', 'canceled'],
  },
  confirmed_by_seller: {
    label: 'Confirmado pelo vendedor',
    variant: 'warning',
    nextStates: ['in_delivery', 'canceled'],
  },
  in_delivery: {
    label: 'Em rota de entrega',
    variant: 'warning',
    nextStates: ['delivered', 'canceled'],
  },
  delivered: {
    label: 'Entregue',
    variant: 'success',
    nextStates: [],
  },
  canceled: {
    label: 'Cancelado',
    variant: 'critical',
    nextStates: [],
  },
};
```

#### Files
- `src/types/orders.ts`

---

## Task 4: Create Order Server Actions

#### Actions
- `getOrders(filters)` - List with status/date/search filters
- `getOrderById(id)` - Single order with items and parties
- `getOrderByCode(code)` - For deep linking
- `createOrder(data)` - Create with items
- `updateOrder(id, data)` - Update order info
- `updateOrderStatus(id, status)` - Change status with validation
- `addOrderItem(orderId, item)` - Add product
- `removeOrderItem(itemId)` - Remove product
- `getOrderAuditLog(orderId)` - Get history

#### Files
- `src/actions/orders.ts`

---

## Task 5: Create Audit Logging Function

```typescript
// src/lib/audit.ts
export async function createAuditLog(
  supabase: SupabaseClient,
  params: {
    entityType: string;
    entityId: string;
    action: 'create' | 'update' | 'delete' | 'status_change';
    userId: string;
    oldData?: Record<string, unknown>;
    newData?: Record<string, unknown>;
    details?: string;
  }
) {
  return supabase.from('audit_logs').insert({
    entity_type: params.entityType,
    entity_id: params.entityId,
    action: params.action,
    user_id: params.userId,
    old_data: params.oldData,
    new_data: params.newData,
    details: params.details,
  });
}
```

#### Files
- `src/lib/audit.ts`

---

## Task 6: Create Orders List Component

#### Features
- Table with all columns from mockup
- Status badge
- Click to select/open
- Pagination

#### Files
- `src/components/features/orders/orders-list.tsx`

---

## Task 7: Create Orders Kanban Component

#### Features
- Six columns for each status
- Droppable zones
- Order count badges
- Horizontal scroll on mobile

#### Files
- `src/components/features/orders/orders-kanban.tsx`

---

## Task 8: Create Order Card Component

#### Features
- Code, value, date
- Client/Seller/Operator info
- Hover actions
- Click to open detail

#### Files
- `src/components/features/orders/order-card.tsx`

---

## Task 9: Create Order Detail Modal

#### Features
- Three tabs: Detalhes, Produtos, Histórico
- Status change dropdown
- Edit button
- Full info display

#### Files
- `src/components/features/orders/order-detail-modal.tsx`

---

## Task 10: Create Order Form Modal

#### Features
- Client/Seller/Operator dropdowns
- Date picker
- Product selection with quantities
- Total calculation

#### Files
- `src/components/features/orders/order-form-modal.tsx`

---

## Task 11: Create Orders Page Route

#### Features
- View toggle (List/Kanban)
- Filters bar
- Deep link support (?order=CODE)
- URL state for filters

#### Files
- `src/app/(protected)/pedidos/page.tsx`
- `src/app/(protected)/pedidos/page-client.tsx`

---

## Task 12: Add Order Seed Data

```sql
-- Insert orders with items
DO $$
DECLARE
  client1_id UUID;
  client2_id UUID;
  seller1_id UUID;
  product1_id UUID;
  product2_id UUID;
  admin_id UUID;
  order1_id UUID;
BEGIN
  -- Get IDs from seeded data
  SELECT id INTO client1_id FROM public.clients WHERE cnpj = '12.345.678/0001-90';
  SELECT id INTO seller1_id FROM public.sellers WHERE cnpj = '55.666.777/0001-88';
  SELECT id INTO product1_id FROM public.products WHERE sku = 'ARR-001';
  SELECT id INTO product2_id FROM public.products WHERE sku = 'FEJ-001';
  SELECT id INTO admin_id FROM public.user_profiles WHERE role = 'admin';
  
  -- Create order
  INSERT INTO public.orders (client_id, seller_id, operator_id, status, delivery_date)
  VALUES (client1_id, seller1_id, admin_id, 'not_started', CURRENT_DATE + 5)
  RETURNING id INTO order1_id;
  
  -- Add items
  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, total_price)
  VALUES 
    (order1_id, product1_id, 10, 24.90, 249.00),
    (order1_id, product2_id, 20, 8.50, 170.00);
  
  -- More orders with different statuses...
END $$;
```

#### Files
- `supabase/seed.sql` (append)

---

## Task 13: Add E2E Tests for Orders

#### Test Cases
- View orders list
- Switch to Kanban view
- Filter by status
- Create new order
- Add products to order
- Open order detail
- Change order status
- View audit history
- Deep link to specific order

#### Files
- `tests/orders.spec.ts`

---

## Test Checklist

- [ ] Orders list displays correctly
- [ ] Kanban columns show orders by status
- [ ] Can create new order with products
- [ ] Order total calculated correctly
- [ ] Status transitions validate correctly
- [ ] Audit log records all changes
- [ ] Deep link opens correct order
- [ ] Filters work correctly
- [ ] View toggle persists

