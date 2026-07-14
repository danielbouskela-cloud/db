# Milestone D: Products

## Feature Story

**Como** analista do sistema OMS  
**Quero** gerenciar catálogo de produtos  
**Para** disponibilizar produtos para venda no marketplace

### Contexto
- Produtos pertencem a um vendedor (FK)
- Cada produto tem SKU único
- Produtos têm categoria, preço, unidade, estoque
- Status: ativo, inativo, sem estoque

---

## Acceptance Criteria

### AC1: Listagem de Produtos
- [ ] Listar todos os produtos em tabela
- [ ] Busca por nome, SKU ou vendedor
- [ ] Filtro por categoria
- [ ] Exibir: nome, SKU, categoria, vendedor, preço, estoque, status
- [ ] Paginação funcional

### AC2: Visualização de Produto
- [ ] Modal de detalhes mostra todas as informações
- [ ] Exibir vendedor associado
- [ ] Exibir imagem (placeholder se não houver)

### AC3: Criação de Produto
- [ ] Formulário com validação
- [ ] Campos obrigatórios: nome, SKU, categoria, vendedor, preço, unidade, estoque
- [ ] SKU deve ser único
- [ ] Seleção de vendedor (dropdown)
- [ ] Upload de imagem (opcional)

### AC4: Edição de Produto
- [ ] Editar todos os campos exceto SKU
- [ ] Atualizar estoque
- [ ] Alterar status baseado em estoque (automaticamente)

### AC5: Status Automático
- [ ] Produto com estoque 0 → status 'out_of_stock'
- [ ] Produto com estoque > 0 → status 'active' (se estava ativo)
- [ ] Admin pode forçar status 'inactive'

---

## Technical Tasks

### Task 1: Database Migration - Products Table
**Files:** `supabase/migrations/[timestamp]_create_products.sql`

- [ ] Criar enum `product_status` (active, inactive, out_of_stock)
- [ ] Criar tabela `products`:
  - `id` (UUID, PK)
  - `name` (TEXT)
  - `sku` (TEXT, UNIQUE)
  - `category` (TEXT)
  - `seller_id` (UUID, FK para sellers)
  - `price` (NUMERIC(10,2))
  - `unit` (TEXT, ex: 'unidade', 'kg', 'pacote')
  - `stock` (INTEGER, default 0)
  - `status` (product_status, default 'active')
  - `description` (TEXT, nullable)
  - `image_url` (TEXT, nullable)
  - `created_by` (UUID, FK para user_profiles)
  - `created_at`, `updated_at` (TIMESTAMPTZ)
- [ ] Índices: sku, seller_id, category, status
- [ ] Trigger para updated_at
- [ ] Trigger para atualizar status baseado em estoque

### Task 2: RLS Policies
**Files:** `supabase/migrations/[timestamp]_create_products.sql`

- [ ] Policy: Analistas e admins podem ver todos os produtos
- [ ] Policy: Visualizadores podem ver apenas produtos ativos
- [ ] Policy: Analistas e admins podem inserir produtos
- [ ] Policy: Analistas e admins podem atualizar produtos
- [ ] Policy: Visualizadores podem apenas ler

### Task 3: Product Server Actions
**Files:** `src/actions/products.ts`

- [ ] `listProducts(search?, category?, sellerId?)` - Listar com filtros
- [ ] `getProductById(id)` - Buscar por ID
- [ ] `createProduct(data)` - Criar produto
- [ ] `updateProduct(id, data)` - Atualizar produto
- [ ] `updateStock(id, quantity)` - Atualizar estoque
- [ ] Validação de SKU único

### Task 4: Products Page
**Files:** `src/app/(routes)/oms/products/page.tsx`, `src/components/features/products/*`

- [ ] Server Component que busca produtos
- [ ] Client Component com tabela, busca, filtros
- [ ] Modal de criação
- [ ] Modal de edição
- [ ] Modal de detalhes
- [ ] Filtro por categoria (dropdown)
- [ ] Filtro por vendedor (dropdown)

### Task 5: Seed Data
**Files:** `supabase/seed.sql`

- [ ] Seed 8-10 produtos de exemplo
- [ ] Variar categorias (Bebidas, Mercearia, Carnes, Hortifruti)
- [ ] Associar a diferentes vendedores
- [ ] Variar estoque (alguns sem estoque)
- [ ] Associar created_by ao admin user

### Task 6: E2E Tests
**Files:** `tests/e2e/products.spec.ts`

- [ ] Test: Listar produtos
- [ ] Test: Buscar produto por SKU
- [ ] Test: Filtrar por categoria
- [ ] Test: Criar produto
- [ ] Test: Editar produto
- [ ] Test: Atualizar estoque
- [ ] Test: Status automático baseado em estoque
- [ ] Test: Visualizador não pode criar/editar

---

## Definition of Done

- [ ] Todos os acceptance criteria passando
- [ ] Testes E2E passando
- [ ] RLS funcionando corretamente
- [ ] Filtros funcionando
- [ ] Status automático funcionando
- [ ] Seed data criado

