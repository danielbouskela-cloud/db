# Build

Construa uma funcionalidade do design ao código de produção. Três fases: Planejamento, Execução e Validação. Resultado: sistema funcional com tabelas reais, Server Actions, RLS e testes.

---

## ⚠️ Production-Ready Output / Resultado Pronto para Produção

**The `/build` command ALWAYS produces production-ready code. This means:**

| Aspect | What Gets Built |
|--------|-----------------|
| **Database** | Real Supabase tables with migrations |
| **Security** | Row Level Security (RLS) policies |
| **Backend** | Server Actions with Result Pattern |
| **Frontend** | Production components (not mockups) |
| **Data** | Real data persistence (not mock data) |
| **Tests** | E2E tests with Playwright |

**The mockup from `/design` is a reference only.** During `/build`, we create the real implementation that replaces mock data with actual database operations.

---

## ⛔ Mockup Files Are READ-ONLY / Arquivos de Mockup são SOMENTE LEITURA

**During `/build`, the agent MUST NOT modify any files in `src/app/mockups/`.**

- ✅ **READ** mockups for visual reference and consistency checking
- ✅ **COPY** patterns from mockups to production code
- ❌ **NEVER EDIT** mockup files
- ❌ **NEVER DELETE** mockup files

The mockup serves as the **user-approved visual contract** and **benchmark** for validation. Production code goes in proper routes (`src/app/(routes)/`) and components (`src/components/features/`).

---

## Seed Data Strategy

Ambientes locais e preview SEMPRE têm seed data. Produção (main) NUNCA executa seeds.

| Environment | Seed Data? | Why |
|-------------|------------|-----|
| **Local** (`npm run db:reset`) | ✅ Always | Enables immediate testing without manual data entry |
| **Preview** (PR branches) | ✅ Always | Reviewers can test features with realistic data |
| **Production** (main branch) | ❌ Never | Real user data only, no test artifacts |

**What gets seeded:**
- Admin user (`admin@cayena.com` / `123456`) for authentication
- Sample records for each feature table (orders, products, clients, etc.)
- Realistic test data that exercises edge cases

---

## Inputs
- Mockup do `/design` em `src/app/mockups/[feature-name]/`
- Feedback do usuário do loop de design

---

## Template de Autenticação

Se a feature requer auth (login, signup, rotas protegidas), use o template em `templates/auth/`.

### Quando Usar Auth Template

| Scenario | Use Auth Template? |
|----------|-------------------|
| Feature needs to identify who the user is | ✅ Yes |
| Data belongs to specific users | ✅ Yes |
| Pages should only be visible to logged-in users | ✅ Yes |
| Public content with no user context | ❌ No |
| Admin-only features | ✅ Yes + Add roles |

### Como Adotar

During **Phase 2: Execution**, if auth is required:

1. **Check if auth is already set up**: Look for `src/actions/auth.ts` and `user_profiles` table
2. **If not set up**, copy the template files:
   ```bash
   # Database migration
   cp templates/auth/migrations/*.sql supabase/migrations/$(date +%Y%m%d%H%M%S)_create_user_profiles.sql
   
   # Server Actions
   cp templates/auth/actions/auth.ts src/actions/auth.ts
   
   # Utilities
   cp templates/auth/lib/auth-utils.ts src/lib/auth-utils.ts
   cp templates/auth/lib/middleware-auth.ts src/lib/supabase/middleware-auth.ts
   
   # Components
   mkdir -p src/components/features/auth
   cp templates/auth/components/*.tsx src/components/features/auth/
   ```
3. **Run migrations**: `npx supabase db push && npm run types`
4. **Configure protected routes** in `src/lib/supabase/middleware-auth.ts`

See `templates/auth/README.md` for complete documentation.

### RLS Policies com Auth

When auth is enabled, your feature's RLS policies should reference `auth.uid()`:

```sql
-- Example: Users can only see their own orders
CREATE POLICY "Users view own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);
```

---

## Visão Geral do Fluxo

### Fluxo Padrão (Feature Única)

```
┌─────────────────────────────────────────────────────────────────┐
│                         /build                                  │
├─────────────────────────────────────────────────────────────────┤
│  Phase 1: PLANNING → 🚦 APPROVAL → Phase 2: EXECUTION →        │
│  Phase 3: VALIDATION → 🚦 USER TEST → Ready for /ship          │
└─────────────────────────────────────────────────────────────────┘
```

### Fluxo por Milestones (Sistemas Grandes)

Quando o escopo é muito grande (sistema inteiro, módulo complexo), o agente automaticamente divide em milestones testáveis e executa o pipeline iterativamente:

```
┌─────────────────────────────────────────────────────────────────┐
│                    /build (Large Feature)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Step 0: SCOPE ANALYSIS                                         │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ • Identify if feature is too large for single sweep     │   │
│  │ • Break into ordered milestones (A → B → C)             │   │
│  │ • Create SINGLE feature branch for entire feature set   │   │
│  │ → Output: Milestone plan with dependencies              │   │
│  └─────────────────────────────────────────────────────────┘   │
│                            ↓                                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 🔁 FOR EACH MILESTONE:                                   │  │
│  │                                                          │  │
│  │   /build-plan (milestone)                                │  │
│  │        ↓                                                 │  │
│  │   🚦 USER APPROVAL                                       │  │
│  │        ↓                                                 │  │
│  │   /build-execute (milestone)                             │  │
│  │        ↓                                                 │  │
│  │   /build-validate (milestone)                            │  │
│  │        ↓                                                 │  │
│  │   🚦 USER TEST (milestone funciona isoladamente)         │  │
│  │        ↓                                                 │  │
│  │   ✅ Commit milestone, continue to next                  │  │
│  │                                                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            ↓                                    │
│                    Ready for /ship                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Builds por Milestone

### Quando Usar

| Sinal de Escopo Grande | Exemplo |
|------------------------|---------|
| Múltiplos CRUDs independentes | "Sistema de gestão com clientes, produtos, pedidos, fornecedores" |
| Módulos com dependências | "Dashboard que depende de relatórios que dependem de dados" |
| >15 tarefas no backlog estimado | Backlog muito grande para contexto único |
| Múltiplas entidades de banco | 4+ tabelas novas necessárias |

### Git Strategy: Uma Branch, Múltiplos Milestones

**⚠️ CRÍTICO: Use UMA ÚNICA branch para todo o feature set.**

```bash
# ✅ CORRETO: Uma branch para tudo
git checkout -b feature/oms-system
# Milestone A: Clientes → commit → validate
# Milestone B: Produtos → commit → validate  
# Milestone C: Pedidos → commit → validate
# Tudo na mesma branch

# ❌ ERRADO: Branches separadas por milestone
git checkout -b feature/oms-clients    # NÃO
git checkout -b feature/oms-products   # NÃO
git checkout -b feature/oms-orders     # NÃO
```

**Por que uma branch única:**
- PRs menores são mais fáceis de revisar, mas milestones relacionados devem ir juntos
- Evita conflitos de merge entre milestones
- Histórico de commits mostra progressão lógica
- Facilita rollback se necessário

### Como o Agente Divide em Milestones

**Step 0: Análise de Escopo**

Ao receber um pedido grande, o agente:

1. **Lista todas as entidades/módulos** necessários
2. **Mapeia dependências** entre eles
3. **Agrupa em milestones** testáveis independentemente
4. **Ordena por dependência** (base primeiro, dependentes depois)

**Exemplo: Sistema OMS**

```markdown
## Milestone Plan: OMS System

### Milestone A: Clientes (Foundation)
- Tabela `clients` + RLS
- CRUD Server Actions
- Listagem e formulário
- **Testável**: Sim (independente)
- **Dependências**: Nenhuma

### Milestone B: Fornecedores
- Tabela `suppliers` + RLS  
- CRUD Server Actions
- Listagem e formulário
- **Testável**: Sim (independente)
- **Dependências**: Nenhuma

### Milestone C: Produtos
- Tabela `products` + FK para suppliers
- CRUD Server Actions
- Listagem com filtro por fornecedor
- **Testável**: Sim (após Milestone B)
- **Dependências**: Milestone B

### Milestone D: Pedidos
- Tabelas `orders` + `order_items`
- FK para clients e products
- Fluxo completo de criação
- **Testável**: Sim (após A, B, C)
- **Dependências**: Milestones A, B, C
```

### Checkpoint Entre Milestones

Após cada milestone validado:

```markdown
✅ **Milestone [N] Completo**

Entregue:
- [Lista do que foi construído]

Validação:
- [N] acceptance criteria passando
- Testes E2E: [status]

Próximo: Milestone [N+1] - [Nome]
Dependências satisfeitas: ✅

Continuar? [Sim / Pausar / Ajustar escopo]
```

**O agente NÃO prossegue para o próximo milestone sem confirmação do usuário.**

---

## Phase 1: Planejamento

**Run the planning sub-command:**

> **Agent**: Execute `/build-plan` with the feature name and mockup location.

See [build-plan.md](build-plan.md) for detailed instructions.

**O que acontece:**
- Três personas analisam o mockup (PM faz perguntas, Designer valida UX, EM sinaliza riscos)
- Backlog unificado com feature story, acceptance criteria e tasks
- **Se escopo grande**: Divisão em milestones com dependências mapeadas

**Output (feature única):**
```
specs/[feature-name]/
└── backlog.md         # Feature story + acceptance criteria + ordered tasks
```

**Output (milestones):**
```
specs/[feature-name]/
├── milestones.md      # Milestone plan with dependencies
├── milestone-a-[name]/
│   └── backlog.md     # Feature story + acceptance criteria + tasks
├── milestone-b-[name]/
│   └── backlog.md
└── ...
```

**GATE 1: Aprovação do Usuário**

> "Aqui está o plano para [feature-name]. Revise o backlog com acceptance criteria. Você aprova? [Sim / Sugerir mudanças]"

**Para milestones:** O usuário aprova o plano geral e cada milestone individualmente antes da execução.

**NÃO prosseguir até o usuário aprovar.**

---

## Phase 2: Execução

**Run the execution sub-command:**

> **Agent**: Execute `/build-execute` with the approved plan.

See [build-execute.md](build-execute.md) for detailed instructions.

**O que acontece:**
- Pull da main, criar feature branch (apenas uma vez, mesmo com milestones)
- Testes E2E gerados a partir dos acceptance criteria
- Cada tarefa implementada seguindo guidelines
- Commits após cada tarefa concluída
- **Milestone Test Gate**: Todos os testes do milestone devem passar antes de prosseguir

**Para milestones:** A branch é criada no primeiro milestone e reutilizada nos demais. Cada milestone recebe commits próprios com prefixo identificador.

**Output:**
- Código funcionando na branch `feature/[feature-name]`
- Suite de testes passando (por milestone ou total)

---

## Phase 3: Validação

**Run the validation sub-command:**

> **Agent**: Execute `/build-validate` to verify the feature works as expected.

See [build-validate.md](build-validate.md) for detailed instructions.

**O que acontece:**
- Testes E2E executados primeiro (devem passar)
- Agente navega pela feature como um usuário para validação visual
- Cada acceptance criterion verificado
- Resultados pontuados e reportados

**GATE 2: Teste do Usuário**

> "Validação completa! Resultados: [pass/fail para cada user story]
> Teste você mesmo em http://localhost:3000/[route].
> Quando satisfeito, use `/ship` para criar proposta."

---

## Referência Rápida

| Phase | Command | Output |
|-------|---------|--------|
| Planning | `/build-plan` | `specs/[feature-name]/` |
| Execution | `/build-execute` | Code on feature branch |
| Validation | `/build-validate` | Pass/fail report |

**Para builds por milestone:**

| Step | O que acontece |
|------|----------------|
| Análise de escopo | Agente identifica necessidade de milestones |
| Divisão | Feature quebrada em A → B → C |
| Branch única | `feature/[feature-name]` criada uma vez |
| Loop | Plan → Execute → Validate para cada milestone |
| Checkpoint | Aprovação do usuário entre milestones |

---

## Mensagem de Sucesso

> "Sua funcionalidade está construída, testada e validada! Use `/ship` para criar uma proposta para revisão."

---

