# Milestone E: Orders + Audit Trail

## Feature Story

**Como** analista do sistema OMS  
**Quero** gerenciar pedidos do marketplace  
**Para** acompanhar o ciclo completo desde criação até entrega

### Contexto
- Pedidos conectam cliente, vendedor e analista responsável
- Status do pedido segue fluxo: Não Iniciado → Em Andamento → Confirmado → Em Rota → Entregue / Cancelado
- Cada mudança de status deve ser auditada
- Deep linking permite compartilhar pedidos específicos

---

## Acceptance Criteria

### AC1: Kanban View
- [ ] Exibir pedidos em colunas por status
- [ ] Cards mostram: código, valor, cliente, vendedor, analista, data de entrega
- [ ] Drag & drop entre colunas (opcional) ou botões de transição
- [ ] Contador de pedidos por status

### AC2: List View
- [ ] Tabela com todas as colunas relevantes
- [ ] Ordenação por data, valor, status
- [ ] Paginação funcional

### AC3: Modal de Detalhes
- [ ] Exibir todas as informações do pedido
- [ ] Lista de itens do pedido
- [ ] Histórico de mudanças de status
- [ ] Botões para transições de status permitidas

### AC4: Filtros
- [ ] Filtrar por analista responsável
- [ ] Filtrar por status
- [ ] Filtrar por data de entrega (range)
- [ ] Busca por código de pedido

### AC5: Transições de Status
- [ ] Apenas transições semânticas permitidas
- [ ] Não Iniciado → Em Andamento ou Cancelado
- [ ] Em Andamento → Confirmado ou Cancelado
- [ ] Confirmado → Em Rota ou Cancelado
- [ ] Em Rota → Entregue ou Cancelado
- [ ] Entregue e Cancelado são estados finais

### AC6: Deep Linking
- [ ] URL `?order=PED-2847` abre modal do pedido
- [ ] Compartilhável entre analistas

### AC7: Audit Trail
- [ ] Todas as mudanças de status são registradas
- [ ] Registro inclui: quem mudou, quando, de qual status para qual
- [ ] Histórico visível no modal de detalhes

---

## Technical Tasks

### Task 1: Database Migration - Orders Tables
**Files:** `supabase/migrations/[timestamp]_create_orders.sql`

- [ ] Criar enum `order_status` (not_started, in_progress, confirmed, in_delivery, delivered, canceled)
- [ ] Criar tabela `orders`:
  - `id` (UUID, PK)
  - `code` (TEXT, UNIQUE, formato PED-XXXX)
  - `client_id` (UUID, FK para clients)
  - `seller_id` (UUID, FK para sellers)
  - `analyst_id` (UUID, FK para user_profiles)
  - `status` (order_status, default 'not_started')
  - `total_value` (NUMERIC(10,2))
  - `delivery_address` (TEXT)
  - `delivery_date` (DATE)
  - `notes` (TEXT, nullable)
  - `created_by` (UUID, FK para user_profiles)
  - `created_at`, `updated_at` (TIMESTAMPTZ)
- [ ] Criar tabela `order_items`:
  - `id` (UUID, PK)
  - `order_id` (UUID, FK para orders)
  - `product_id` (UUID, FK para products)
  - `quantity` (INTEGER)
  - `unit_price` (NUMERIC(10,2))
  - `total_price` (NUMERIC(10,2))
  - `created_at` (TIMESTAMPTZ)
- [ ] Criar tabela `order_status_history`:
  - `id` (UUID, PK)
  - `order_id` (UUID, FK para orders)
  - `from_status` (order_status, nullable)
  - `to_status` (order_status)
  - `changed_by` (UUID, FK para user_profiles)
  - `created_at` (TIMESTAMPTZ)
- [ ] Índices: orders (code, client_id, seller_id, analyst_id, status), order_items (order_id), order_status_history (order_id)
- [ ] Trigger para gerar código único (PED-XXXX)
- [ ] Trigger para registrar mudanças de status

### Task 2: Database Migration - Audit Logs Table
**Files:** `supabase/migrations/[timestamp]_create_audit_logs.sql`

- [ ] Criar enum `audit_action` (create, update, delete, status_change)
- [ ] Criar enum `audit_entity` (order, client, seller, product, user)
- [ ] Criar tabela `audit_logs`:
  - `id` (UUID, PK)
  - `entity_type` (audit_entity)
  - `entity_id` (UUID)
  - `action` (audit_action)
  - `changed_by` (UUID, FK para user_profiles)
  - `old_values` (JSONB, nullable)
  - `new_values` (JSONB, nullable)
  - `created_at` (TIMESTAMPTZ)
- [ ] Índices: entity_type, entity_id, changed_by, created_at
- [ ] Trigger genérico para audit em todas as tabelas principais

### Task 3: RLS Policies
**Files:** `supabase/migrations/[timestamp]_create_orders.sql`

- [ ] Policy: Analistas e admins podem ver todos os pedidos
- [ ] Policy: Visualizadores podem ver apenas pedidos
- [ ] Policy: Analistas e admins podem criar pedidos
- [ ] Policy: Analistas e admins podem atualizar pedidos
- [ ] Policy: Analista responsável pode atualizar seu próprio pedido
- [ ] Policies similares para order_items e order_status_history

### Task 4: Order Server Actions
**Files:** `src/actions/orders.ts`

- [ ] `listOrders(filters?)` - Listar com filtros opcionais
- [ ] `getOrderById(id)` - Buscar por ID
- [ ] `getOrderByCode(code)` - Buscar por código
- [ ] `createOrder(data)` - Criar pedido com itens
- [ ] `updateOrderStatus(id, newStatus)` - Mudar status (com validação de transição)
- [ ] `updateOrder(id, data)` - Atualizar dados do pedido
- [ ] `cancelOrder(id)` - Cancelar pedido

### Task 5: Audit Server Actions
**Files:** `src/actions/audit.ts`

- [ ] `getAuditLogs(entityType, entityId)` - Buscar logs de uma entidade
- [ ] `getOrderHistory(orderId)` - Buscar histórico de status de um pedido
- [ ] Função helper para criar logs automaticamente

### Task 6: Orders Page - Kanban View
**Files:** `src/app/(routes)/oms/orders/page.tsx`, `src/components/features/orders/*`

- [ ] Server Component que busca pedidos
- [ ] Client Component com toggle Kanban/Lista
- [ ] Componente Kanban com colunas por status
- [ ] Cards de pedido com informações colapsadas
- [ ] Botões de transição rápida nos cards

### Task 7: Orders Page - List View
**Files:** `src/components/features/orders/orders-list-view.tsx`

- [ ] Tabela completa com todas as colunas
- [ ] Ordenação clicável
- [ ] Paginação

### Task 8: Order Detail Modal
**Files:** `src/components/features/orders/order-detail-modal.tsx`

- [ ] Modal completo com todas as informações
- [ ] Lista de itens do pedido
- [ ] Histórico de mudanças de status
- [ ] Botões de transição de status
- [ ] Deep linking support (URL params)

### Task 9: Filters Component
**Files:** `src/components/features/orders/orders-filters.tsx`

- [ ] Busca por código
- [ ] Filtro por analista (dropdown)
- [ ] Filtro por status (multi-select)
- [ ] Filtro por data de entrega (date range)

### Task 10: Seed Data
**Files:** `supabase/seed.sql`

- [ ] Seed 10-15 pedidos de exemplo
- [ ] Variar status (distribuir entre todas as colunas)
- [ ] Associar a diferentes clientes, vendedores, analistas
- [ ] Criar itens de pedido para cada pedido
- [ ] Criar histórico de status para pedidos que mudaram

### Task 11: E2E Tests
**Files:** `tests/e2e/orders.spec.ts`

- [ ] Test: Listar pedidos (Kanban e Lista)
- [ ] Test: Buscar pedido por código
- [ ] Test: Criar pedido
- [ ] Test: Mudar status do pedido
- [ ] Test: Transições válidas funcionam
- [ ] Test: Transições inválidas são bloqueadas
- [ ] Test: Deep linking funciona
- [ ] Test: Filtros funcionam
- [ ] Test: Histórico de status é registrado
- [ ] Test: Visualizador não pode criar/editar

---

## Definition of Done

- [ ] Todos os acceptance criteria passando
- [ ] Testes E2E passando
- [ ] Kanban e Lista funcionando
- [ ] Transições de status validadas
- [ ] Deep linking funcionando
- [ ] Audit trail completo
- [ ] Seed data criado

