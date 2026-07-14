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

## ⚠️ No Code in Planning / Sem Código no Planejamento

**The backlog describes WHAT to build, not HOW to build it.**

| ✅ DO (High-Level Guidance) | ❌ DON'T (Implementation Details) |
|-----------------------------|-----------------------------------|
| "Create RLS policies: admins can CRUD all, users can read all and update own" | Full SQL CREATE POLICY statements |
| "Server Action with Result pattern, admin-only check" | Full TypeScript function implementation |
| "Table with columns: name, email, role badge, action menu" | Full TSX component code |
| "Fields: name (required), email (required, validated), role dropdown" | Full form JSX with state management |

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

## Step 2: Análise de Escopo (Milestone Check)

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
- Branch única: `{project-name}-{version}-{feature}-{model}-{cursor}`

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

## Step 3: Análise de Personas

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

## Step 4: Criar Backlog Unificado

**⚠️ CRITICAL: This step prevents missing features during execution.**

The `backlog.md` is the **single source of truth** for each feature/milestone. It contains everything: feature story, acceptance criteria (which become E2E tests), and task breakdown.

**There is NO separate `user-stories.md` file.** Everything goes in `backlog.md`.

### 4.1 Feature Story & Acceptance Criteria (For E2E Tests)

**⚠️ CRITICAL: Acceptance criteria become automated tests. Write them to be testable.**

Start with the high-level feature description:

```markdown
## Feature: [Feature Name]

As a [user type],
When I [action sequence],
I expect [observable outcome].

### Acceptance Criteria

| ID | Criterion | E2E Test? | Test Steps |
|----|-----------|-----------|------------|
| AC1 | Users can log in with email/password | ✅ | goto /login → fill email/password → submit → expect /dashboard |
| AC2 | Invalid credentials show error message | ✅ | goto /login → fill wrong credentials → submit → expect error visible |
| AC3 | Empty form shows validation errors | ✅ | goto /login → click submit → expect "required" messages |
| AC4 | Database has admin seed user | ❌ | (verified by AC1 passing) |
```

**E2E Test Column Rules:**
- ✅ = This criterion becomes a Playwright test
- ❌ = Verified indirectly by other tests or not UI-testable
- **Test Steps** = Pseudo-code the agent uses to generate real tests

### 4.2 Task Summary Table

Create a quick-reference table with all tasks:

```markdown
## Tasks

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 1 | Create [entity] table migration | pending | none |
| 2 | Create [entity] Server Actions | pending | 1 |
| 3 | Create [entity] List Component | pending | 2 |
| ... | ... | ... | ... |
```

### 4.3 Task Details (High-Level Only)

For each task, provide **guidance without code**:

```markdown
---

## Task [N]: [Task Name]

**Status:** pending  
**Depends On:** [Task IDs or "none"]

### Deliverable
[What exists when this task is done - one sentence]

### Guidance
- **Schema**: [columns and types, one line each]
- **RLS**: [policy rules in plain English]
- **Actions**: [function names and what they do]
- **UI**: [components and their behavior]
- **Files**: [paths to create/modify]

### Notes
[Any risks or special considerations from EM analysis]
```

### 4.4 Example Task Descriptions

**Database Task (Good):**
```markdown
## Task 1: Create user_profiles Migration

**Status:** pending  
**Depends On:** none

### Deliverable
Migration creates `user_profiles` table with role-based access control.

### Guidance
- **Schema**: id (UUID, FK auth.users), display_name (TEXT), role (ENUM: admin|analyst), avatar_url (TEXT?), is_active (BOOL), timestamps
- **RLS**: Enable RLS. Admins can CRUD all profiles. Users can read all and update only their own (except role).
- **Files**: `supabase/migrations/[timestamp]_create_user_profiles.sql`

### Notes
⚠️ Trigger needed for auto-creating profile on signup
```

**Server Action Task (Good):**
```markdown
## Task 2: Create User Server Actions

**Status:** pending  
**Depends On:** 1

### Deliverable
Server Actions for user CRUD operations in `src/actions/users.ts`.

### Guidance
- **Actions**: getUsers (admin only, list all), getUserById, createUser (admin only, creates auth + profile), updateUser, deactivateUser (soft delete)
- **Pattern**: Result pattern with success/error/code. Check admin role before mutations.
- **Files**: `src/actions/users.ts`

### Notes
⚠️ createUser requires service role key for admin API
```

**Component Task (Good):**
```markdown
## Task 3: Create Users List Component

**Status:** pending  
**Depends On:** 2

### Deliverable
Client component displaying users in a table with actions.

### Guidance
- **UI**: Table with avatar (initials), name, email, role badge (magic=admin, info=analyst), status badge, action menu (edit, deactivate)
- **States**: Empty state, loading skeleton
- **Files**: `src/components/features/users/users-list.tsx`
```

### 4.5 Requirements Traceability (Optional)

If the feature is complex, add a traceability section at the end:

```markdown
---

## Requirements Traceability

| Req | Description | Task(s) |
|-----|-------------|---------|
| E1 | CRUD for users (admin only) | 1, 2, 3, 4, 5 |
| E2 | Role-based access | 1, 6 |
| I1 | Empty state | 3 |
| I2 | Loading states | 3, 5 |
```

---

## Step 5: Salvar Resultados

Create the specs folder structure:

```
specs/[project-name]/
├── project.json       # Project metadata (auto-created by npm run start-feature)
└── backlog.md         # Single source of truth: feature story + acceptance criteria + tasks
```

**For milestone builds:**
```
specs/[project-name]/
├── project.json               # Project metadata (name, version, model, cursor)
├── milestones.md              # Overall milestone plan with dependencies
├── milestone-a-[name]/
│   └── backlog.md             # Feature story + acceptance criteria + tasks for this milestone
├── milestone-b-[name]/
│   └── backlog.md
└── ...
```

### project.json Structure

If `project.json` doesn't exist (e.g., branch created manually), create it:

```json
{
  "name": "[project-name]",
  "version": "v1",
  "feature": "[feature-name]",
  "model": "claude",
  "cursorVersion": "0.47",
  "branch": "[project-name]-v1-[feature]-claude-0.47",
  "createdAt": "[YYYY-MM-DD]",
  "description": "[Brief description of the app]"
}
```

### backlog.md Structure

```markdown
# [Feature Name] - Backlog

Generated: [date]  
Mockup: src/app/mockups/[feature-name]/

---

## Feature: [Feature Name]

As a [user type],
When I [action sequence],
I expect [observable outcome].

### Acceptance Criteria (E2E Tests)

| ID | Criterion | E2E? | Test Steps |
|----|-----------|------|------------|
| AC1 | [Testable criterion] | ✅ | [action sequence] → expect [result] |
| AC2 | [Another criterion] | ✅ | [action sequence] → expect [result] |
| AC3 | [Non-UI criterion] | ❌ | (verified by AC1) |

---

## Tasks

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 1 | ... | pending | none |
| 2 | ... | pending | 1 |
| ... | ... | ... | ... |

---

## Task 1: [Name]

**Status:** pending  
**Depends On:** none

### Deliverable
[One sentence]

### Guidance
- **Schema/Actions/UI**: [high-level description]
- **Files**: [paths]

### Notes
[Risks if any]

---

## Task 2: [Name]
...

---

## Requirements Traceability

| Acceptance Criterion | Verified By Task(s) |
|---------------------|---------------------|
| AC1 | Tasks 1, 2, 3 |
| AC2 | Tasks 2, 4 |
```

---

## Output

**Feature única:**
- `specs/[project-name]/project.json` - Project metadata (auto-created or manual)
- `specs/[project-name]/backlog.md` - Single source of truth (feature story + acceptance criteria + tasks)

**Milestone builds:**
- `specs/[project-name]/project.json` - Project metadata
- `specs/[project-name]/milestones.md` - Plano de milestones com dependências
- `specs/[project-name]/milestone-a-[name]/backlog.md` - Backlog completo para este milestone
- `specs/[project-name]/milestone-b-[name]/backlog.md`
- ...

**⛔ Do NOT create separate `user-stories.md` files. Everything goes in `backlog.md`.**

## Mensagem de Sucesso

**Feature única:**
> "Planejamento completo!
> - `specs/[feature-name]/backlog.md` com [N] tarefas e [M] acceptance criteria para testes E2E
> ⚠️ Riscos: [resumo]
> Revise o plano. Quando aprovar, seguimos para execução."

**Milestone builds:**
> "Planejamento completo para sistema grande!
> - [N] milestones identificados: [A] → [B] → [C]
> - Branch única: `{project-name}-{version}-{feature}-{model}-{cursor}`
> - Total: [N] tarefas, [M] acceptance criteria para testes E2E
> 
> Revise o plano em `specs/[feature-name]/milestones.md`.
> Aprovaremos e executaremos um milestone por vez.
> Começar com Milestone A?"

---

