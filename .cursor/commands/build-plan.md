# Build Plan

Crie um plano detalhado antes de escrever código de produção. Analise o mockup através de três personas para capturar edge cases, segurança e UX.

---

## ⚠️ Always Production-Ready / Sempre Pronto para Produção

**The plan ALWAYS targets a production-ready implementation:**

- **Database**: Real Supabase tables with migrations (not mock data)
- **Security**: RLS policies for all tables (not open access)
- **Backend**: Server Actions with proper error handling (not client-side fetches)
- **Tests**: E2E tests covering all user stories (not manual testing only)

**Do NOT ask the user** whether they want "mockup only" or "full production". The answer is always full production. The mockup from `/design` is just a visual reference - we build the real thing.

---

## Inputs
- Mockup do `/design` em `src/app/mockups/[feature-name]/`
- Feedback do usuário do loop de design

---

## Step 1: Revisar o Mockup

Before starting persona analysis, load the mockup into context:

```
1. Read all files in src/app/mockups/[feature-name]/
2. Identify all interactive elements (buttons, forms, links)
3. Note all data displayed (lists, cards, tables)
4. Map all possible user actions
```

---

## Step 1.5: Análise de Escopo (Milestone Check)

**Determine if the feature needs to be split into milestones.**

### Sinais de Escopo Grande

| Indicador | Threshold |
|-----------|-----------|
| Entidades de banco | 4+ tabelas novas |
| CRUDs independentes | 3+ módulos separados |
| Tarefas estimadas | >15 tarefas no backlog |
| Dependências complexas | Módulos que dependem uns dos outros |

### Se Escopo Grande → Criar Milestone Plan

```markdown
# Milestone Plan: [Feature Name]

## Visão Geral
- Total de milestones: [N]
- Branch única: `feature/[feature-name]`

## Milestones

### Milestone A: [Nome] (Foundation)
- **Entidades**: [tabelas]
- **Funcionalidades**: [lista]
- **Testável isoladamente**: Sim/Não
- **Dependências**: Nenhuma

### Milestone B: [Nome]
- **Entidades**: [tabelas]  
- **Funcionalidades**: [lista]
- **Testável isoladamente**: Sim/Não
- **Dependências**: Milestone A

### Milestone C: [Nome]
- **Entidades**: [tabelas]
- **Funcionalidades**: [lista]
- **Testável isoladamente**: Sim/Não
- **Dependências**: Milestones A, B

## Ordem de Execução
A → B → C (respeitando dependências)
```

### Regras de Divisão

1. **Cada milestone deve ser testável** - Após completar, o usuário pode validar
2. **Dependências respeitadas** - Não começar B se depende de A incompleto
3. **Foundation primeiro** - Auth, tabelas base, configs vão no milestone inicial
4. **Tamanho gerenciável** - Cada milestone: 4-8 tarefas

### Output do Milestone Plan

Salvar em `specs/[feature-name]/milestones.md` ANTES de continuar com a análise de personas para cada milestone.

---

## Step 2: Análise de Personas

Analyze the mockup through three different lenses. Each persona has a specific focus and communication style.

### 🎯 Product Manager (Vocal - Asks Questions)

**Role:** Surface edge cases and clarify ambiguous flows.

**Focus Areas:**
- What happens when the user performs action X?
- What are the error states? Success states?
- What data is required vs. optional?
- What are the loading states?
- What happens with empty data?
- Who can see/do what? (permissions)

**Agent Behavior:**
1. List all edge cases you can identify
2. **ASK the user** about cases that are unclear
3. Use plain language, not technical jargon

**Exemplos de Perguntas:**
- "O que acontece se o usuário enviar o formulário duas vezes rapidamente?"
- "Todos os usuários devem ver esses dados, ou apenas o dono?"
- "Que mensagem mostramos quando não há dados?"
- "Essa ação pode ser desfeita? Se sim, como?"

**Output:** List of clarified edge cases and user-confirmed behaviors.

---

### 🎨 Product Designer (Vocal - Validates UX)

**Role:** Ensure the user experience is complete and intuitive.

**Focus Areas:**
- Are there any UX dead-ends? (user gets stuck with no way forward)
- Are all states covered? (loading, error, empty, success)
- Are micro-interactions from the mockup documented?
- Is the flow intuitive or confusing?
- Are touch targets large enough for mobile?

**Agent Behavior:**
1. Walk through each user flow mentally
2. Identify missing states or unclear transitions
3. **ASK the user** about UX decisions that need clarification

**Exemplos de Perguntas:**
- "Depois que o usuário completar essa ação, para onde ele vai?"
- "O mockup mostra uma lista - o que aparece quando vazia?"
- "Devemos mostrar confirmação antes de deletar?"
- "Existe forma de voltar dessa tela?"

**Output:** List of confirmed UX states and transitions.

---

### 🔧 Engineering Manager (Flags Risks)

**Role:** Identify technical risks, security concerns, and architectural decisions.

**Focus Areas:**
- Security: Who can access what? RLS policies needed?
- Performance: Any heavy queries or large data sets?
- Architecture: Server Actions vs. Route Handlers?
- Database: What tables/columns are needed?
- Tech stack: Any violations of our constraints?
- Migrations: What SQL changes are needed?

**Agent Behavior:**
1. **Read** `.cursor/rules/200-tech-stack.mdc` to check constraints
2. **Read** `.cursor/rules/500-security.mdc` for security checklist
3. **Read** `.cursor/rules/700-database.mdc` for migration standards
4. Identify risks and **PRESENT them to the user** (don't ask, inform)

**Output Format:**

```
⚠️ ENGINEERING RISKS / RISCOS DE ENGENHARIA

1. [SECURITY] Description of security concern
   Mitigation: Proposed solution

2. [PERFORMANCE] Description of performance concern
   Mitigation: Proposed solution

3. [DATABASE] Migration required
   Tables: [list]
   RLS: [policies needed]

4. [ARCHITECTURE] Architectural decision
   Recommendation: [approach]
```

**Output:** List of flagged risks with mitigations.

---

## Step 3: Extração de Requisitos

**⚠️ CRITICAL: This step prevents missing features during execution.**

Before generating user stories, exhaustively catalog ALL requirements. The agent tends to lose context during long execution phases, so the plan must be comprehensive enough to serve as the single source of truth.

### 3.1 Extract Explicit Requirements (High Weight)

These come directly from:
- User's written request
- Mockup review feedback
- Answers to persona questions

**Format each explicit requirement:**
```markdown
| ID | Source | Requirement | Priority |
|----|--------|-------------|----------|
| E1 | User request | "CRUD for clients" | HIGH |
| E2 | User feedback | "Filter by status" | HIGH |
| E3 | Mockup approval | "Show total count" | HIGH |
```

### 3.2 Derive Implicit Requirements (Medium Weight)

**Automatically expand feature patterns.** When the user requests a feature type, derive ALL standard components:

| Feature Type | Implicit Requirements (MUST include ALL) |
|--------------|------------------------------------------|
| **CRUD** | Create form/modal, Read list/table, Update form, Delete with confirmation, Empty state, Loading states, Error handling |
| **List/Table** | Column headers, Sorting, Pagination OR infinite scroll, Empty state, Row actions (view/edit/delete), Selection (if batch actions) |
| **Form** | All fields with labels, Validation messages, Submit button, Cancel/back action, Success feedback, Error feedback |
| **Dashboard** | Summary cards, Data visualizations, Refresh/reload, Date range selector (if time-based), Export (if data-heavy) |
| **Detail View** | Back navigation, Edit action, Delete action, Related data sections, Audit trail (if applicable) |

**Example: User says "CRUD for clients"**

The agent MUST derive:
```markdown
| ID | Derived From | Requirement | Priority |
|----|--------------|-------------|----------|
| I1 | CRUD pattern | Create new client button + form | MEDIUM |
| I2 | CRUD pattern | Client list/table view | MEDIUM |
| I3 | CRUD pattern | Edit client form | MEDIUM |
| I4 | CRUD pattern | Delete client with confirmation | MEDIUM |
| I5 | CRUD pattern | Empty state when no clients | MEDIUM |
| I6 | CRUD pattern | Loading state during data fetch | MEDIUM |
| I7 | CRUD pattern | Error state on fetch failure | MEDIUM |
| I8 | List pattern | Pagination or infinite scroll | MEDIUM |
| I9 | List pattern | Search/filter capability | MEDIUM |
```

### 3.3 Extract UI Component Requirements

Walk through the mockup and list EVERY interactive element:

```markdown
### UI Components Checklist

**Buttons:**
- [ ] "New Client" button → Opens create form
- [ ] "Edit" action → Opens edit form
- [ ] "Delete" action → Shows confirmation
- [ ] "Save" button → Submits form
- [ ] "Cancel" button → Closes form

**Forms:**
- [ ] Client name field (required)
- [ ] Client email field (required, validated)
- [ ] Client phone field (optional)
- [ ] Form validation messages

**Feedback:**
- [ ] Success toast on create/update/delete
- [ ] Error messages on failure
- [ ] Loading spinners during async operations
```

### 3.4 Create Requirements Traceability Matrix

**Every requirement MUST map to at least one task.** Create this matrix to ensure nothing is missed:

```markdown
| Requirement ID | Description | Task(s) | Status |
|----------------|-------------|---------|--------|
| E1 | CRUD for clients | T1, T2, T3, T4, T5, T6 | pending |
| I1 | Create button + form | T3, T5 | pending |
| I2 | Client list view | T2, T4 | pending |
| ... | ... | ... | ... |
```

**⛔ FORBIDDEN:** Moving to Step 4 if ANY requirement has no mapped task.

---

## Step 4: Gerar User Stories

After requirements extraction is complete, create user stories at two levels:

### Feature-Level User Stories

These describe the overall feature from the user's perspective.

**Format:**
```markdown
## Feature: [Feature Name]

As a [user type],
When I [action sequence],
I expect [observable outcome].

### Acceptance Criteria
- [ ] Criterion 1 (testable)
- [ ] Criterion 2 (testable)
- [ ] Criterion 3 (testable)
```

**Example:**
```markdown
## Feature: Order Management Dashboard

As a sales manager,
When I open the orders page and filter by status,
I expect to see only orders matching my selected status, sorted by date.

### Acceptance Criteria
- [ ] Page loads with all orders visible by default
- [ ] Filter dropdown shows all available statuses
- [ ] Selecting a status updates the list without page reload
- [ ] Order count updates to reflect filtered results
- [ ] Empty state shows when no orders match filter
```

### Task-Level User Stories

These are atomic units of work that compose into the feature.

**Format:**
```markdown
## Task [N]: [Task Name]

**Status:** pending
**Depends On:** [Task IDs or "none"]

### Definition of Done
[Specific, testable deliverable]

### User Story
"When I [action], I see [result]"

### Implementation Guide
- **Files:** [Paths to create/modify]
- **Pattern:** [Reference existing code]
- **Rules:** [Specific guidelines to follow]

### Notes
[Any EM-flagged risks or special considerations]
```

---

## Step 5: Criar Task Backlog

Break down the feature into ordered, atomic tasks.

### Task Categories

1. **Database Tasks** (if needed)
   - Migration file creation
   - RLS policy setup
   - Type generation

2. **Backend Tasks**
   - Server Actions
   - Validation logic
   - Error handling

3. **Frontend Tasks**
   - Components
   - Pages/routes
   - State management

4. **Test Tasks**
   - E2E test scaffolding
   - Test implementation

### Task Ordering Rules

1. Database tasks come first (others depend on schema)
2. Backend tasks before frontend (components need data)
3. Tests can be written alongside (Test-Informed Development)
4. Respect explicit dependencies between tasks

### Example Migration Task

```markdown
## Task 1: Create Orders Table Migration

**Status:** pending
**Depends On:** none

### Definition of Done
Migration file exists at `supabase/migrations/[timestamp]_create_orders.sql` and runs without errors.

### User Story
"When I run the migration, the orders table is created with proper constraints."

### Implementation Guide
- **Files:** `supabase/migrations/YYYYMMDDHHMMSS_create_orders.sql`
- **Pattern:** Reference `supabase/migrations/` for existing patterns
- **Rules:** Use `IF NOT EXISTS`, include RLS policies, add indexes for filtered columns

### SQL Guidance
```sql
-- Create the table
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending',
  total_amount NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

-- Index for status filtering
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
```

### Notes
⚠️ [SECURITY] Ensure user_id is set server-side, never from client input.
```

---

## Step 6: Salvar Resultados

Create the specs folder structure:

```
specs/[feature-name]/
├── requirements.md    # Explicit + implicit requirements with traceability
├── user-stories.md    # All feature-level and task-level user stories
└── backlog.md         # Ordered task list ready for execution
```

### requirements.md Structure

```markdown
# [Feature Name] - Requirements

Generated: [date]
Mockup: src/app/mockups/[feature-name]/

## Explicit Requirements (from user)

| ID | Source | Requirement | Priority |
|----|--------|-------------|----------|
| E1 | User request | ... | HIGH |
| E2 | ... | ... | ... |

## Implicit Requirements (derived)

| ID | Derived From | Requirement | Priority |
|----|--------------|-------------|----------|
| I1 | CRUD pattern | Create button + form | MEDIUM |
| I2 | ... | ... | ... |

## UI Components Checklist

- [ ] Component 1
- [ ] Component 2
- [ ] ...

## Requirements Traceability Matrix

| Req ID | Description | Task(s) | Status |
|--------|-------------|---------|--------|
| E1 | ... | T1, T2 | pending |
| I1 | ... | T3 | pending |
```

### user-stories.md Structure

```markdown
# [Feature Name] - User Stories

Generated: [date]
Mockup: src/app/mockups/[feature-name]/
Requirements: specs/[feature-name]/requirements.md

## Feature-Level Stories

[Feature story 1]

[Feature story 2]

---

## Task-Level Stories

[Task 1 story]

[Task 2 story]

...
```

### backlog.md Structure

```markdown
# [Feature Name] - Task Backlog

Generated: [date]
Total Tasks: [N]

## Summary

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 1 | Create orders table migration | pending | none |
| 2 | Create getOrders Server Action | pending | 1 |
| 3 | Create OrdersList component | pending | 2 |
| ... | ... | ... | ... |

---

## Task Details

[Full task 1 details]

---

[Full task 2 details]

---

...
```

---

## Output

**Feature única:**
- `specs/[feature-name]/user-stories.md` - User stories com critérios de aceitação
- `specs/[feature-name]/backlog.md` - Backlog de tarefas ordenado

**Milestone builds:**
- `specs/[feature-name]/milestones.md` - Plano de milestones com dependências
- `specs/[feature-name]/milestone-a/user-stories.md`
- `specs/[feature-name]/milestone-a/backlog.md`
- `specs/[feature-name]/milestone-b/user-stories.md`
- `specs/[feature-name]/milestone-b/backlog.md`
- ...

## Mensagem de Sucesso

**Feature única:**
> "Planejamento completo!
> - `specs/[feature-name]/user-stories.md` com [N] user stories
> - `specs/[feature-name]/backlog.md` com [N] tarefas
> ⚠️ Riscos: [resumo]
> Revise o plano. Quando aprovar, seguimos para execução."

**Milestone builds:**
> "Planejamento completo para sistema grande!
> - [N] milestones identificados: [A] → [B] → [C]
> - Branch única: `feature/[feature-name]`
> - Total: [N] tarefas distribuídas
> 
> Revise o plano em `specs/[feature-name]/milestones.md`.
> Aprovaremos e executaremos um milestone por vez.
> Começar com Milestone A?"

---

