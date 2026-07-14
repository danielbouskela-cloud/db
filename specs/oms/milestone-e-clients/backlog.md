# Milestone E: Clients - Backlog

## Feature Story

**Como** operador do sistema,
**Quero** gerenciar os clientes cadastrados,
**Para que** eu possa criar pedidos para eles.

---

## Acceptance Criteria

### AC1: Tabela clients existe
- [ ] Tabela `clients` criada com: id, name, email, phone, cnpj, address, city, state
- [ ] Trigger de audit registra alterações
- [ ] RLS permite leitura para autenticados, edição para admins

### AC2: Listagem funciona
- [ ] Rota `/clientes` renderiza grid de cards
- [ ] Busca por nome/email/CNPJ funciona
- [ ] Cards mostram info de contato resumida

### AC3: CRUD completo
- [ ] Botão "Novo Cliente" abre modal
- [ ] Modal de criação com todos os campos
- [ ] Menu de ações: Ver detalhes, Editar, Excluir
- [ ] Exclusão pede confirmação

### AC4: Page de detalhes
- [ ] Rota `/clientes/[id]` renderiza detalhes
- [ ] Mostra pedidos do cliente
- [ ] Mostra histórico de alterações
- [ ] Sidebar com info completa + stats

---

## Technical Tasks

1. Migration: criar tabela `clients`
2. Migration: trigger de audit
3. Migration: RLS policies
4. Seed: clientes de exemplo
5. Server Actions: CRUD completo
6. Page: `/clientes` com grid
7. Page: `/clientes/[id]` com detalhes
8. E2E Test: CRUD cliente
