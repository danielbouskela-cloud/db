# Milestone C: Sellers

## Feature Story

**Como** analista do sistema OMS  
**Quero** gerenciar vendedores/fornecedores do marketplace  
**Para** manter catálogo de produtos e acompanhar performance

### Contexto
- Vendedores são empresas fornecedoras (CNPJ)
- Cada vendedor tem um catálogo de produtos
- Vendedores têm rating baseado em avaliações
- Status: ativo, inativo, pendente (aprovação)

---

## Acceptance Criteria

### AC1: Listagem de Vendedores
- [ ] Listar todos os vendedores em tabela
- [ ] Busca por nome, CNPJ ou email
- [ ] Exibir: nome fantasia, CNPJ, localização, status, rating, quantidade de produtos
- [ ] Paginação funcional

### AC2: Visualização de Vendedor
- [ ] Modal de detalhes mostra todas as informações
- [ ] Exibir estatísticas: produtos cadastrados, pedidos realizados, total de vendas
- [ ] Exibir rating (se houver)

### AC3: Criação de Vendedor
- [ ] Formulário com validação
- [ ] Campos obrigatórios: razão social, nome fantasia, CNPJ, email, telefone, endereço
- [ ] Status padrão: 'pending' (requer aprovação)
- [ ] Validação de CNPJ

### AC4: Edição de Vendedor
- [ ] Editar todos os campos exceto CNPJ
- [ ] Admin pode alterar status (ativar/desativar)
- [ ] Validação de campos

### AC5: Desativação de Vendedor
- [ ] Soft delete via status
- [ ] Vendedor desativado não aparece em seleções
- [ ] Produtos do vendedor ficam inativos automaticamente

---

## Technical Tasks

### Task 1: Database Migration - Sellers Table
**Files:** `supabase/migrations/[timestamp]_create_sellers.sql`

- [ ] Criar enum `seller_status` (active, inactive, pending)
- [ ] Criar tabela `sellers`:
  - `id` (UUID, PK)
  - `name` (TEXT, razão social)
  - `trade_name` (TEXT, nome fantasia)
  - `cnpj` (TEXT, UNIQUE)
  - `email` (TEXT)
  - `phone` (TEXT)
  - `address` (TEXT)
  - `city` (TEXT)
  - `state` (TEXT, 2 chars)
  - `status` (seller_status, default 'pending')
  - `rating` (NUMERIC(3,2), nullable, 0-5)
  - `created_by` (UUID, FK para user_profiles)
  - `created_at`, `updated_at` (TIMESTAMPTZ)
- [ ] Índices: cnpj, email, status, rating
- [ ] Trigger para updated_at

### Task 2: RLS Policies
**Files:** `supabase/migrations/[timestamp]_create_sellers.sql`

- [ ] Policy: Analistas e admins podem ver todos os vendedores
- [ ] Policy: Visualizadores podem ver apenas vendedores ativos
- [ ] Policy: Analistas e admins podem inserir vendedores
- [ ] Policy: Analistas e admins podem atualizar vendedores
- [ ] Policy: Admin pode alterar status

### Task 3: Seller Server Actions
**Files:** `src/actions/sellers.ts`

- [ ] `listSellers(search?)` - Listar com busca opcional
- [ ] `getSellerById(id)` - Buscar por ID
- [ ] `createSeller(data)` - Criar vendedor
- [ ] `updateSeller(id, data)` - Atualizar vendedor
- [ ] `activateSeller(id)` - Ativar vendedor (admin only)
- [ ] `deactivateSeller(id)` - Desativar vendedor

### Task 4: Sellers Page
**Files:** `src/app/(routes)/oms/sellers/page.tsx`, `src/components/features/sellers/*`

- [ ] Server Component que busca vendedores
- [ ] Client Component com tabela, busca, modais
- [ ] Modal de criação
- [ ] Modal de edição
- [ ] Modal de detalhes com estatísticas
- [ ] Badge de rating com estrelas

### Task 5: Seed Data
**Files:** `supabase/seed.sql`

- [ ] Seed 5-6 vendedores de exemplo
- [ ] Variar status (maioria ativo, alguns pendentes)
- [ ] Adicionar ratings variados
- [ ] Associar created_by ao admin user

### Task 6: E2E Tests
**Files:** `tests/e2e/sellers.spec.ts`

- [ ] Test: Listar vendedores
- [ ] Test: Buscar vendedor por nome
- [ ] Test: Criar vendedor
- [ ] Test: Editar vendedor
- [ ] Test: Ativar/desativar vendedor
- [ ] Test: Visualizador não pode criar/editar

---

## Definition of Done

- [ ] Todos os acceptance criteria passando
- [ ] Testes E2E passando
- [ ] RLS funcionando corretamente
- [ ] Rating exibido corretamente
- [ ] Seed data criado

