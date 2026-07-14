# Milestone B: Users - Backlog

## Feature Story

**Como** administrador do sistema,
**Quero** gerenciar os usuários que operam o sistema (admin, analyst, operator),
**Para que** eu possa controlar quem tem acesso e quais permissões cada um possui.

---

## Acceptance Criteria

### AC1: Tabela oms_users existe
- [ ] Tabela `oms_users` criada com: id (FK user_profiles), role, active, initials
- [ ] Enum `user_role` criado: 'admin', 'analyst', 'operator'
- [ ] Trigger de audit registra alterações

### AC2: RLS protege os dados
- [ ] Apenas admins podem criar/editar usuários
- [ ] Todos autenticados podem visualizar usuários
- [ ] Soft delete (active = false) ao invés de DELETE

### AC3: Page de usuários funciona
- [ ] Rota `/usuarios` renderiza corretamente
- [ ] Tabela lista todos os usuários com role e status
- [ ] Busca por nome/email funciona
- [ ] Modal de criação/edição funciona
- [ ] Toggle ativo/inativo funciona

### AC4: Apenas admins acessam edição
- [ ] Banner informa quando usuário não é admin
- [ ] Botões de edição ficam desabilitados para não-admins

---

## Technical Tasks

1. Migration: criar enum `user_role` e tabela `oms_users`
2. Migration: trigger de audit para `oms_users`
3. Migration: RLS policies
4. Seed: usuários de exemplo
5. Server Actions: CRUD completo
6. Page: `/usuarios` com tabela e modais
7. E2E Test: criar/editar/desativar usuário
