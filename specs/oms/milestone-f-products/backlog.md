# Milestone F: Products - Backlog

## Feature Story

**Como** operador do sistema,
**Quero** gerenciar o catálogo de produtos,
**Para que** eu possa incluí-los nos pedidos.

---

## Acceptance Criteria

### AC1: Tabela products existe
- [ ] Tabela `products` criada com: id, name, sku, category, price, unit, stock, seller_id
- [ ] FK para `sellers` funciona
- [ ] Trigger de audit registra alterações
- [ ] RLS permite leitura para autenticados, edição para admins

### AC2: Listagem funciona
- [ ] Rota `/produtos` renderiza tabela
- [ ] Busca por nome/SKU funciona
- [ ] Filtro por categoria funciona
- [ ] Filtro por vendedor funciona
- [ ] Indicador de estoque baixo (< 50)

### AC3: CRUD completo
- [ ] Botão "Novo Produto" abre modal
- [ ] Modal de criação com seleção de vendedor
- [ ] Menu de ações: Editar, Excluir
- [ ] Exclusão pede confirmação

---

## Technical Tasks

1. Migration: criar tabela `products`
2. Migration: trigger de audit
3. Migration: RLS policies
4. Seed: produtos de exemplo
5. Server Actions: CRUD completo
6. Page: `/produtos` com tabela e filtros
7. E2E Test: CRUD produto, filtros

