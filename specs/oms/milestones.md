# OMS System - Milestone Plan

Generated: 2025-12-01
Mockup: src/app/mockups/oms/
Branch: `feature/oms-system`

---

## Visão Geral

O sistema OMS (Order Management System) é um back-office completo para gerenciamento de pedidos em um marketplace B2B. O sistema permite que operadores (analistas e administradores) gerenciem clientes, vendedores, produtos e pedidos.

### Entidades do Sistema

| Entidade | Descrição | Tabela |
|----------|-----------|--------|
| **Audit** | Infraestrutura de histórico | `audit_logs` |
| **Users** | Operadores do sistema (admin/analyst) | `user_profiles` |
| **Sellers** | Fornecedores/Vendedores | `sellers` |
| **Products** | Catálogo de produtos | `products` |
| **Clients** | Clientes compradores | `clients` |
| **Orders** | Pedidos com itens e status | `orders`, `order_items` |

### Métricas do Projeto

- **Total de milestones**: 7
- **Total de tabelas**: 7 (audit_logs, user_profiles, sellers, products, clients, orders, order_items)
- **Estimativa de tarefas**: ~50 tarefas
- **Branch única**: `feature/oms-system`

---

## Dependency Graph

```
                    ┌─────────────────┐
                    │  Milestone A    │
                    │     Audit       │
                    │ (Infrastructure)│
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Milestone B    │
                    │     Users       │
                    │   (Foundation)  │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Milestone C    │
                    │      Auth       │
                    │   (Security)    │
                    └────────┬────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│  Milestone D    │ │  Milestone E    │ │  Milestone F    │
│    Sellers      │ │   Products      │ │    Clients      │
│   (Vendors)     │ │   (Catalog)     │ │   (Buyers)      │
└────────┬────────┘ └────────┬────────┘ └────────┬────────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Milestone G    │
                    │     Orders      │
                    │  (Core Feature) │
                    └─────────────────┘
```

---

## Milestone A: Audit (Infrastructure)

**Objetivo**: Criar a infraestrutura de auditoria que será utilizada por todas as outras entidades.

### Entidades
- `audit_logs` - Tabela de histórico de alterações

### Schema
```sql
audit_logs (
  id UUID PRIMARY KEY,
  entity_type TEXT NOT NULL,     -- 'user', 'seller', 'product', 'client', 'order'
  entity_id UUID NOT NULL,
  action TEXT NOT NULL,          -- 'create', 'update', 'delete', 'status_change'
  user_id UUID,                  -- NULL for system actions
  old_data JSONB,
  new_data JSONB,
  details TEXT,
  created_at TIMESTAMPTZ
)
```

### Funcionalidades
- Tabela `audit_logs` com RLS
- Helper function `createAuditLog()` para Server Actions
- Indexes para queries por entity e timestamp

### Testável Isoladamente
✅ Sim - Infraestrutura independente

### Dependências
Nenhuma (infrastructure)

### Estimativa
~4 tarefas

---

## Milestone B: Users (Foundation)

**Objetivo**: Criar a estrutura de usuários do sistema com suporte a roles (admin/analyst).

### Entidades
- `user_profiles` - Perfis de usuários com roles

### Funcionalidades
- Tabela `user_profiles` com role (admin/analyst)
- RLS para proteção de dados
- CRUD de usuários (somente admin)
- Listagem de usuários
- Formulário de criação de usuário
- **Audit logging** em todas as operações

### Testável Isoladamente
✅ Sim - Tabela pode ser testada com dados seed

### Dependências
- **Milestone A** (audit_logs table)

### Estimativa
~6 tarefas

---

## Milestone C: Auth (Security)

**Objetivo**: Implementar autenticação e proteção de rotas.

### Entidades
- Utiliza `auth.users` (Supabase built-in)
- Relaciona com `user_profiles`

### Funcionalidades
- Login com email/senha
- Logout
- Proteção de rotas (middleware)
- Seed de usuário admin
- Layout autenticado com sidebar
- User menu com avatar e signout

### Testável Isoladamente
✅ Sim - Login/logout funcionam independentemente

### Dependências
- **Milestone B** (user_profiles table)

### Estimativa
~8 tarefas

---

## Milestone D: Sellers (Vendors)

**Objetivo**: CRUD completo para vendedores/fornecedores.

### Entidades
- `sellers` - Fornecedores do marketplace

### Schema
```sql
sellers (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  cnpj TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
```

### Funcionalidades
- Listagem de vendedores com busca
- Criar vendedor (modal)
- Editar vendedor (modal)
- Excluir vendedor (com confirmação)
- Validação de CNPJ
- **Audit logging** em todas as operações

### Testável Isoladamente
✅ Sim - CRUD independente

### Dependências
- **Milestone A** (audit_logs)
- **Milestone C** (authenticated routes)

### Estimativa
~7 tarefas

---

## Milestone E: Products (Catalog)

**Objetivo**: CRUD completo para catálogo de produtos.

### Entidades
- `products` - Produtos do catálogo

### Schema
```sql
products (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  sku TEXT UNIQUE NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
```

### Funcionalidades
- Listagem de produtos com filtro por categoria
- Criar produto (modal)
- Editar produto (modal)
- Excluir produto (com confirmação)
- Badge de estoque (ok/baixo/crítico)
- **Audit logging** em todas as operações

### Testável Isoladamente
✅ Sim - CRUD independente

### Dependências
- **Milestone A** (audit_logs)
- **Milestone C** (authenticated routes)

### Estimativa
~7 tarefas

---

## Milestone F: Clients (Buyers)

**Objetivo**: CRUD completo para clientes compradores.

### Entidades
- `clients` - Clientes do marketplace

### Schema
```sql
clients (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  cnpj TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
```

### Funcionalidades
- Listagem de clientes com busca
- Criar cliente (modal)
- Editar cliente (modal)
- Excluir cliente (com confirmação)
- Validação de CNPJ
- **Audit logging** em todas as operações

### Testável Isoladamente
✅ Sim - CRUD independente

### Dependências
- **Milestone A** (audit_logs)
- **Milestone C** (authenticated routes)

### Estimativa
~7 tarefas

---

## Milestone G: Orders (Core Feature)

**Objetivo**: Gestão completa de pedidos com Kanban, Lista e Audit Trail.

### Entidades
- `orders` - Pedidos
- `order_items` - Itens do pedido

### Schema
```sql
orders (
  id UUID PRIMARY KEY,
  code TEXT UNIQUE NOT NULL, -- PED-2025-001
  status order_status NOT NULL DEFAULT 'not_started',
  client_id UUID REFERENCES clients(id),
  seller_id UUID REFERENCES sellers(id),
  operator_id UUID REFERENCES auth.users(id),
  delivery_date DATE,
  notes TEXT,
  total NUMERIC(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

order_items (
  id UUID PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL,
  total_price NUMERIC(10,2) NOT NULL
)
```

### Status Workflow
```
not_started → in_progress → confirmed_by_seller → in_delivery → delivered
      ↓              ↓                ↓                 ↓
  canceled       canceled         canceled          canceled
```

### Funcionalidades
- Listagem de pedidos (tabela)
- Kanban view com drag (status columns)
- Criar pedido (modal com seleção de produtos)
- Editar pedido
- Alterar status (com validação de transições)
- Modal de detalhes do pedido
- Filtros (status, analista, data de entrega)
- Deep linking (URL com ID do pedido)
- **Audit trail completo** (usando infraestrutura do Milestone A)

### Testável Isoladamente
⚠️ Parcial - Depende de dados em sellers, products e clients

### Dependências
- **Milestone A** (audit_logs)
- **Milestone C** (authenticated routes)
- **Milestone D** (sellers)
- **Milestone E** (products)
- **Milestone F** (clients)

### Estimativa
~11 tarefas

---

## Ordem de Execução

| # | Milestone | Dependências | Pode Paralelizar? |
|---|-----------|--------------|-------------------|
| 1 | A: Audit | Nenhuma | N/A |
| 2 | B: Users | A | N/A |
| 3 | C: Auth | B | N/A |
| 4 | D: Sellers | A, C | ✅ com E, F |
| 5 | E: Products | A, C | ✅ com D, F |
| 6 | F: Clients | A, C | ✅ com D, E |
| 7 | G: Orders | A, C, D, E, F | ❌ |

**Nota**: Milestones D, E e F podem ser executados em paralelo pois são independentes entre si, mas serão executados sequencialmente conforme ordem do usuário.

---

## Riscos Técnicos

### ⚠️ SECURITY
1. **RLS obrigatória** em todas as tabelas
2. **Roles devem ser verificadas** para operações admin-only
3. **CNPJ validation** para evitar duplicados

### ⚠️ PERFORMANCE
1. **Indexes** em campos filtráveis (status, dates, entity_type)
2. **Pagination** obrigatória em listagens
3. **Audit logs** podem crescer - considerar retention policy

### ⚠️ DATABASE
1. **Cascade deletes** configurados corretamente
2. **Foreign keys** para integridade referencial
3. **Audit helper** deve ser chamado em todos os Server Actions

---

## Seed Data

Cada milestone incluirá seed data apropriado:

| Milestone | Seed Data |
|-----------|-----------|
| A: Audit | - (tabela de logs) |
| B: Users | Admin user (admin@oms.com / 123456) |
| C: Auth | - |
| D: Sellers | 2-3 vendedores exemplo |
| E: Products | 5-6 produtos exemplo |
| F: Clients | 2-3 clientes exemplo |
| G: Orders | 5-6 pedidos em diferentes status |

---

## Checkpoints

Após cada milestone:

1. ✅ Código commitado na branch
2. ✅ Migrations aplicadas com sucesso
3. ✅ Testes E2E passando
4. ✅ User review antes de prosseguir

---

## Próximos Passos

1. **Aprovar este plano geral** de milestones
2. **Iniciar Milestone A** (Audit) com planning detalhado
3. Executar cada milestone sequencialmente com validação entre eles

