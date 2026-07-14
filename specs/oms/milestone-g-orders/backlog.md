# Milestone G: Orders - Backlog

## Feature Story

**Como** analista do sistema,
**Quero** gerenciar pedidos com diferentes status,
**Para que** eu possa acompanhar o fluxo desde a criação até a entrega.

---

## Acceptance Criteria

### AC1: Tabelas de pedidos existem
- [ ] Tabela `orders` criada com: id, code, client_id, seller_id, analyst_id, status, delivery_date, notes
- [ ] Tabela `order_items` criada com: id, order_id, product_id, quantity, unit_price
- [ ] Enum `order_status`: not_started, in_progress, confirmed_by_seller, in_delivery, delivered, canceled
- [ ] Triggers de audit funcionam
- [ ] RLS permite leitura para autenticados, edição baseada em role

### AC2: Visualização em Lista
- [ ] Rota `/pedidos` renderiza tabela
- [ ] Colunas: Código, Cliente, Vendedor, Valor, Entrega, Responsável, Status, Ações
- [ ] Filtros funcionam: status, responsável, data
- [ ] Busca por código/cliente/vendedor funciona

### AC3: Visualização Kanban
- [ ] Toggle Lista/Kanban funciona
- [ ] 6 colunas de status
- [ ] Cards mostram: código, cliente, vendedor, responsável, valor, data
- [ ] Drag & drop muda status

### AC4: Transições de status semânticas
- [ ] not_started → in_progress ou canceled
- [ ] in_progress → confirmed_by_seller ou canceled
- [ ] confirmed_by_seller → in_delivery ou canceled
- [ ] in_delivery → delivered ou canceled
- [ ] delivered e canceled são estados finais

### AC5: Modal de detalhes com deep link
- [ ] URL `/pedidos?order=xxx` abre modal
- [ ] Modal mostra: cliente, vendedor, responsável, itens, resumo
- [ ] Aba "Detalhes" com info completa
- [ ] Aba "Histórico" com audit trail
- [ ] Botões de copiar/compartilhar link

---

## Technical Tasks

1. Migration: criar enum `order_status`
2. Migration: criar tabela `orders`
3. Migration: criar tabela `order_items`
4. Migration: triggers de audit
5. Migration: RLS policies
6. Seed: pedidos em vários status
7. Server Actions: CRUD + updateStatus
8. Page: `/pedidos` com List view
9. Component: Kanban view
10. Component: OrderDetailModal
11. Feature: drag & drop com validação
12. E2E Test: criar pedido, mudar status, filtrar, deep link
