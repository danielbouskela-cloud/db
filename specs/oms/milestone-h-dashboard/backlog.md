# Milestone H: Dashboard - Backlog

## Feature Story

**Como** gestor do sistema,
**Quero** ver uma visão geral da operação em um dashboard,
**Para que** eu possa acompanhar KPIs e identificar problemas rapidamente.

---

## Acceptance Criteria

### AC1: Dashboard renderiza na raiz
- [ ] Rota `/` (após login) renderiza dashboard
- [ ] Layout com sidebar funciona

### AC2: KPIs exibidos
- [ ] Card: Total de Pedidos
- [ ] Card: Pedidos Pendentes (não iniciados + em andamento)
- [ ] Card: Em Transporte (confirmado + em rota)
- [ ] Card: Concluídos (entregues)
- [ ] Card: Receita Total (pedidos ativos)

### AC3: Pedidos recentes
- [ ] Lista dos 5 pedidos mais recentes
- [ ] Cada item mostra: código, cliente, valor, data, responsável, status
- [ ] Clique abre modal de detalhes

### AC4: Acesso rápido
- [ ] Links para: Clientes, Vendedores, Produtos
- [ ] Cada link mostra contagem

### AC5: Alertas
- [ ] Alerta de pedidos aguardando processamento
- [ ] Alerta de pedidos em trânsito

---

## Technical Tasks

1. Server Action: `getDashboardStats()`
2. Page: `/` (dashboard) com layout
3. Component: KPI cards
4. Component: Recent orders list
5. Component: Quick access links
6. Component: Alerts section
7. E2E Test: dashboard carrega, navegação funciona

