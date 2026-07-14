# Milestone D: Sellers - Backlog

## Feature Story

**Como** operador do sistema,
**Quero** gerenciar os vendedores/fornecedores cadastrados,
**Para que** eu possa associá-los aos produtos e pedidos.

---

## Acceptance Criteria

### AC1: Tabela sellers existe
- [ ] Tabela `sellers` criada com: id, name, email, phone, cnpj, category, rating
- [ ] Trigger de audit registra alterações
- [ ] RLS permite leitura para autenticados, edição para admins

### AC2: Listagem funciona
- [ ] Rota `/vendedores` renderiza grid de cards
- [ ] Busca por nome/email/categoria funciona
- [ ] Cards mostram info resumida + rating

### AC3: CRUD completo
- [ ] Botão "Novo Vendedor" abre modal
- [ ] Modal de criação com todos os campos
- [ ] Menu de ações: Ver detalhes, Editar, Excluir
- [ ] Exclusão pede confirmação

### AC4: Page de detalhes
- [ ] Rota `/vendedores/[id]` renderiza detalhes
- [ ] Mostra produtos do vendedor
- [ ] Mostra pedidos relacionados
- [ ] Sidebar com info de contato

---

## Technical Tasks

1. Migration: criar tabela `sellers`
2. Migration: trigger de audit
3. Migration: RLS policies
4. Seed: vendedores de exemplo
5. Server Actions: CRUD completo
6. Page: `/vendedores` com grid
7. Page: `/vendedores/[id]` com detalhes
8. E2E Test: CRUD vendedor
