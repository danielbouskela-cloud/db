# Milestone A: Foundation - Backlog

Generated: 2025-12-02
Mockup: `src/app/mockups/credit-engine/`
Milestone: A of 3

---

## Feature: Workflow Management

As a **credit analyst**,
When I access the credit engine,
I expect to **create, view, edit, and delete credit analysis workflows**,
So that I can **build custom credit decision flows for different scenarios**.

---

## Acceptance Criteria (E2E Tests)

| ID | Criterion | E2E? | Test Steps |
|----|-----------|------|------------|
| AC1 | User can view list of workflows | ✅ | goto /credit-engine → expect workflows list visible |
| AC2 | User can search workflows by name | ✅ | type "Premium" in search → expect filtered list |
| AC3 | User can create new workflow | ✅ | click "Novo Workflow" → fill name → submit → expect new workflow in list |
| AC4 | User can edit workflow metadata | ✅ | click "Editar" → change name → save → expect updated name |
| AC5 | User can duplicate workflow | ✅ | click menu → "Duplicar" → expect copy in list with "(cópia)" suffix |
| AC6 | User can delete workflow | ✅ | click menu → "Excluir" → confirm → expect workflow removed |
| AC7 | Workflow shows status badge | ✅ | expect "Ativo", "Rascunho", or "Inativo" badge per workflow |
| AC8 | Workflow shows API endpoint | ✅ | expect `/api/credit/[id]` visible for each workflow |
| AC9 | Empty state shows when no workflows | ✅ | delete all → expect "Nenhum workflow" message |
| AC10 | Bureaus list is available | ✅ | goto /credit-engine → click workflow → expect 5 bureaus in sidebar |

---

## Tasks

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| A1 | Create `workflows` table migration | complete | none |
| A2 | Create `bureaus` table migration + seed | complete | none |
| A3 | Create Workflow Server Actions | complete | A1 |
| A4 | Create Workflows List Page | complete | A3 |
| A5 | Create Workflow CRUD Modals | complete | A4 |
| A6 | Create E2E tests for Milestone A | complete | A5 |

---

## Task A1: Create `workflows` Table Migration

**Status:** complete
**Depends On:** none

### Deliverable
Migration creates `workflows` table with status management and API endpoint generation.

### Guidance
- **Schema**:
  - `id` (UUID, PK, default gen_random_uuid())
  - `name` (TEXT, NOT NULL)
  - `description` (TEXT)
  - `status` (ENUM: 'draft', 'active', 'inactive', default 'draft')
  - `api_endpoint` (TEXT, generated from id)
  - `created_by` (UUID, FK auth.users, nullable for now)
  - `created_at` (TIMESTAMPTZ, default now())
  - `updated_at` (TIMESTAMPTZ, default now())
- **RLS**:
  - Enable RLS
  - Policy: authenticated users can CRUD all workflows (MVP - no multi-tenant)
  - Future: restrict by created_by or organization
- **Trigger**: `updated_at` auto-update on UPDATE
- **Files**: `supabase/migrations/[timestamp]_create_workflows.sql`

### Notes
⚠️ `api_endpoint` should be generated as `/api/credit/{id}` or use a slug from name
⚠️ Consider adding `version` column for future versioning

---

## Task A2: Create `bureaus` Table Migration + Seed

**Status:** complete
**Depends On:** none

### Deliverable
Migration creates `bureaus` table with 5 pre-configured bureaus as seed data.

### Guidance
- **Schema**:
  - `id` (TEXT, PK) - e.g., 'serasa', 'spc'
  - `name` (TEXT, NOT NULL)
  - `description` (TEXT)
  - `response_fields` (JSONB) - array of {name, type, example}
  - `is_active` (BOOLEAN, default true)
  - `created_at` (TIMESTAMPTZ, default now())
- **RLS**:
  - Enable RLS
  - Policy: authenticated users can SELECT only
  - Admin-only INSERT/UPDATE/DELETE (future)
- **Seed**: Add 5 bureaus in `supabase/seed.sql`:
  - Serasa Experian (score, hasRestrictions, restrictionCount, lastUpdate, riskLevel)
  - SPC Brasil (status, protestCount, debts, paymentHistory)
  - Boa Vista SCPC (score, creditLimit, behaviorScore, segment)
  - Quod (positiveScore, paymentPunctuality, accountsInGoodStanding, averagePaymentDelay)
  - Receita Federal (situacao, capitalSocial, dataAbertura, atividadePrincipal, naturezaJuridica)
- **Files**:
  - `supabase/migrations/[timestamp]_create_bureaus.sql`
  - Update `supabase/seed.sql`

### Notes
⚠️ response_fields JSONB allows flexible field definitions per bureau
⚠️ Bureaus are config data, not user-created (for MVP)

---

## Task A3: Create Workflow Server Actions

**Status:** complete
**Depends On:** A1

### Deliverable
Server Actions for workflow CRUD in `src/actions/workflows.ts`.

### Guidance
- **Actions**:
  - `getWorkflows()` - List all workflows, ordered by updated_at desc
  - `getWorkflowById(id)` - Get single workflow
  - `createWorkflow(data)` - Create with name, description; status defaults to 'draft'
  - `updateWorkflow(id, data)` - Update name, description, status
  - `duplicateWorkflow(id)` - Copy workflow with "(cópia)" suffix, status 'draft'
  - `deleteWorkflow(id)` - Hard delete (soft delete in future)
  - `getBureaus()` - List all active bureaus
- **Pattern**: Result pattern with success/error/code
- **Validation**: Zod schemas for input
- **Files**:
  - `src/actions/workflows.ts`
  - `src/lib/schemas/workflow.ts` (Zod schemas)

### Notes
⚠️ createWorkflow should auto-generate api_endpoint from id
⚠️ duplicateWorkflow needs to also copy nodes/connections (Milestone B)

---

## Task A4: Create Workflows List Page

**Status:** complete
**Depends On:** A3

### Deliverable
Page at `/credit-engine` showing list of workflows with search.

### Guidance
- **UI Components**:
  - Header with title "Motor de Crédito" and "Novo Workflow" button
  - Search input with filter
  - Workflow cards: name, status badge, description, API endpoint, updated date
  - Action buttons: "Editar", dropdown menu (Duplicar, Ver API, Excluir)
  - Empty state with illustration
- **States**: Loading skeleton, empty state, error state
- **Data**: Server component fetching via Server Actions
- **Files**:
  - `src/app/credit-engine/page.tsx`
  - `src/components/features/credit-engine/workflow-list.tsx`
  - `src/components/features/credit-engine/workflow-card.tsx`

### Notes
⚠️ Use existing design system components (Badge, Button, Modal)
⚠️ Status badge variants: success=active, caution=draft, default=inactive

---

## Task A5: Create Workflow CRUD Modals

**Status:** complete
**Depends On:** A4

### Deliverable
Modals for creating, editing, and deleting workflows.

### Guidance
- **Modals**:
  - New Workflow Modal: name (required), description (optional)
  - Edit Workflow Modal: same fields + status select
  - Delete Confirmation Modal: destructive action confirmation
- **Forms**: Use react-hook-form with Zod validation
- **UX**:
  - Show loading state on submit
  - Show success toast on completion
  - Optimistic updates or revalidate path
- **Files**:
  - `src/components/features/credit-engine/workflow-form-modal.tsx`
  - `src/components/features/credit-engine/delete-workflow-modal.tsx`

### Notes
⚠️ Duplicate doesn't need modal - inline action with immediate feedback
⚠️ Delete should have confirmation to prevent accidents

---

## Task A6: Create E2E Tests for Milestone A

**Status:** complete
**Depends On:** A5

### Deliverable
Playwright E2E tests covering all acceptance criteria.

### Guidance
- **Test file**: `tests/credit-engine/workflows.spec.ts`
- **Setup**: Seed test data or create via API
- **Tests**:
  - AC1: View workflows list
  - AC2: Search workflows
  - AC3: Create new workflow
  - AC4: Edit workflow
  - AC5: Duplicate workflow
  - AC6: Delete workflow
  - AC7: Status badges visible
  - AC8: API endpoint visible
  - AC9: Empty state
  - AC10: Bureaus list visible
- **Cleanup**: Delete test workflows after each test

### Notes
⚠️ Use data-testid attributes for reliable selectors
⚠️ Tests should be independent (no state dependency between tests)

---

## Requirements Traceability

| Acceptance Criterion | Verified By Task(s) |
|---------------------|---------------------|
| AC1 | A4, A6 |
| AC2 | A4, A6 |
| AC3 | A3, A5, A6 |
| AC4 | A3, A5, A6 |
| AC5 | A3, A4, A6 |
| AC6 | A3, A5, A6 |
| AC7 | A4, A6 |
| AC8 | A1, A4, A6 |
| AC9 | A4, A6 |
| AC10 | A2, A3, A6 |

