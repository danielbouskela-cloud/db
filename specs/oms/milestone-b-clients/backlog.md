# Milestone B: Clients

## Feature Story

**Como** analista do sistema OMS  
**Quero** gerenciar clientes do marketplace  
**Para** manter cadastro atualizado e acompanhar histórico de pedidos

### Contexto
- Clientes são empresas (CNPJ)
- Cada cliente tem múltiplos endereços de entrega
- Clientes podem estar ativos ou inativos
- Histórico de pedidos é rastreado por cliente

---

## Acceptance Criteria

### AC1: Listagem de Clientes
- [ ] Listar todos os clientes em tabela
- [ ] Busca por nome, CNPJ ou email
- [ ] Exibir: nome fantasia, razão social, CNPJ, contato, localização, status
- [ ] Paginação funcional

### AC2: Visualização de Cliente
- [ ] Modal de detalhes mostra todas as informações
- [ ] Exibir estatísticas: total de pedidos, valor total gasto
- [ ] Exibir histórico de criação e atualização

### AC3: Criação de Cliente
- [ ] Formulário com validação
- [ ] Campos obrigatórios: razão social, nome fantasia, CNPJ, email, telefone, endereço
- [ ] Validação de CNPJ (formato brasileiro)
- [ ] Após criação, redireciona para lista

### AC4: Edição de Cliente
- [ ] Editar todos os campos exceto CNPJ
- [ ] Validação de campos
- [ ] Atualização de `updated_at` automática

### AC5: Desativação de Cliente
- [ ] Soft delete via status (não deleta registro)
- [ ] Cliente desativado não aparece em seleções de novos pedidos
- [ ] Histórico de pedidos permanece acessível

---

## Technical Tasks

### Task 1: Database Migration - Clients Table
**Files:** `supabase/migrations/[timestamp]_create_clients.sql`

- [ ] Criar tabela `clients`:
  - `id` (UUID, PK)
  - `name` (TEXT, razão social)
  - `trade_name` (TEXT, nome fantasia)
  - `cnpj` (TEXT, UNIQUE, formato XX.XXX.XXX/XXXX-XX)
  - `email` (TEXT)
  - `phone` (TEXT)
  - `address` (TEXT)
  - `city` (TEXT)
  - `state` (TEXT, 2 chars)
  - `status` (client_status enum: active, inactive)
  - `created_by` (UUID, FK para user_profiles)
  - `created_at`, `updated_at` (TIMESTAMPTZ)
- [ ] Índices: cnpj, email, status
- [ ] Trigger para updated_at

### Task 2: RLS Policies
**Files:** `supabase/migrations/[timestamp]_create_clients.sql`

- [ ] Policy: Analistas e admins podem ver todos os clientes
- [ ] Policy: Visualizadores podem ver apenas clientes ativos
- [ ] Policy: Analistas e admins podem inserir clientes
- [ ] Policy: Analistas e admins podem atualizar clientes
- [ ] Policy: Ninguém pode deletar (soft delete via status)

### Task 3: Client Server Actions
**Files:** `src/actions/clients.ts`

- [ ] `listClients(search?)` - Listar com busca opcional
- [ ] `getClientById(id)` - Buscar por ID
- [ ] `createClient(data)` - Criar cliente
- [ ] `updateClient(id, data)` - Atualizar cliente
- [ ] `deactivateClient(id)` - Desativar cliente
- [ ] Validação de CNPJ

### Task 4: Clients Page
**Files:** `src/app/(routes)/oms/clients/page.tsx`, `src/components/features/clients/*`

- [ ] Server Component que busca clientes
- [ ] Client Component com tabela, busca, modais
- [ ] Modal de criação
- [ ] Modal de edição
- [ ] Modal de detalhes
- [ ] Ação de desativar

### Task 5: Seed Data
**Files:** `supabase/seed.sql`

- [ ] Seed 6-8 clientes de exemplo
- [ ] Variar status (maioria ativo, alguns inativos)
- [ ] Associar created_by ao admin user

### Task 6: E2E Tests
**Files:** `tests/e2e/clients.spec.ts`

- [ ] Test: Listar clientes
- [ ] Test: Buscar cliente por nome
- [ ] Test: Criar cliente
- [ ] Test: Editar cliente
- [ ] Test: Desativar cliente
- [ ] Test: Visualizador não pode criar/editar

---

## Definition of Done

- [ ] Todos os acceptance criteria passando
- [ ] Testes E2E passando
- [ ] RLS funcionando corretamente
- [ ] Validação de CNPJ funcionando
- [ ] Seed data criado

