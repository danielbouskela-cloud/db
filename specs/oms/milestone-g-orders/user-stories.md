# Milestone G: Orders - User Stories

Generated: 2025-12-01
Mockup: src/app/mockups/oms/pedidos/page.tsx

---

## Feature-Level Stories

### Feature 1: Order List View

As an **OMS operator**,
When I access the Orders page in list view,
I expect to see all orders in a table with key information and filters.

#### Acceptance Criteria
- [ ] Table shows: Code, Date, Value, Client, Seller, Status, Delivery Date
- [ ] Can filter by status
- [ ] Can filter by delivery date
- [ ] Can search by order code, client name, or seller name
- [ ] Click on row opens order detail modal
- [ ] Pagination for large datasets

---

### Feature 2: Order Kanban View

As an **OMS operator**,
When I access the Orders page in Kanban view,
I expect to see orders organized by status in draggable columns.

#### Acceptance Criteria
- [ ] Six columns: Não iniciado, Em andamento, Confirmado, Em entrega, Entregue, Cancelado
- [ ] Each card shows: Code, Value, Client, Seller, Operator, Delivery Date
- [ ] Can drag cards between valid status transitions
- [ ] Invalid transitions are blocked
- [ ] Counter shows number of orders per column
- [ ] Click on card opens order detail modal

---

### Feature 3: Order Creation

As an **OMS operator**,
When I click "Novo pedido",
I expect to create a new order with client, seller, products, and delivery date.

#### Acceptance Criteria
- [ ] Select client from dropdown
- [ ] Select seller from dropdown
- [ ] Assign operator (defaults to current user)
- [ ] Select delivery date
- [ ] Add products with quantities
- [ ] Total calculated automatically
- [ ] Order code auto-generated (PED-YYYY-NNN)
- [ ] Success creates order and refreshes list

---

### Feature 4: Order Detail Modal

As an **OMS operator**,
When I click on an order,
I expect to see full details with products, parties, and audit history.

#### Acceptance Criteria
- [ ] Modal shows order code and current status
- [ ] Three tabs: Details, Products, History
- [ ] Details tab: Client info, Seller info, Operator info, Delivery info
- [ ] Products tab: Table with items, quantities, prices, totals
- [ ] History tab: Audit trail with timestamps and user names
- [ ] Can change status via dropdown (valid transitions only)
- [ ] Deep link URL (?order=PED-XXX) opens modal on load

---

### Feature 5: Status Workflow

As an **OMS operator**,
When I change an order status,
I expect the system to validate the transition and log the change.

#### Status Flow
```
not_started → in_progress → confirmed_by_seller → in_delivery → delivered
      ↓              ↓                ↓                 ↓
  canceled       canceled         canceled          canceled
```

#### Acceptance Criteria
- [ ] Only valid transitions are available
- [ ] Status change creates audit log entry
- [ ] Status change updates order timestamp
- [ ] UI reflects new status immediately

---

### Feature 6: Audit Trail

As an **OMS operator**,
When I view order history,
I expect to see a complete log of all changes with who and when.

#### Acceptance Criteria
- [ ] Log entries for: create, update, status_change, delete
- [ ] Each entry shows: action, user, timestamp, details
- [ ] Timeline format with newest first
- [ ] Automatic logging (no manual trigger needed)

---

## Task-Level Stories

### Task 1: Create orders and order_items Migration
### Task 2: Create audit_logs Migration  
### Task 3: Create Order Status Enum
### Task 4: Create Order Server Actions
### Task 5: Create Audit Logging Function
### Task 6: Create Orders List Component
### Task 7: Create Orders Kanban Component
### Task 8: Create Order Card Component
### Task 9: Create Order Detail Modal
### Task 10: Create Order Form Modal
### Task 11: Create Orders Page Route with View Toggle
### Task 12: Add Order Seed Data
### Task 13: Add E2E Tests for Orders

