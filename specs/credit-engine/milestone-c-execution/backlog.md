# Milestone C: Execution Engine - Backlog

Generated: 2025-12-02
Mockup: `src/app/mockups/credit-engine/`
Milestone: C of 3

---

## Feature: Workflow Execution API

As a **backend developer**,
When I call the workflow API endpoint,
I expect to **receive a credit decision based on the workflow logic**,
So that I can **automate credit analysis in my application**.

---

## Acceptance Criteria (E2E Tests)

| ID | Criterion | E2E? | Test Steps |
|----|-----------|------|------------|
| AC1 | API endpoint executes workflow | ✅ | POST /api/credit/[id] with context → expect decision response |
| AC2 | Bureau nodes return mock data | ✅ | execute workflow with bureau node → expect mock data in response |
| AC3 | Logic nodes evaluate conditions | ✅ | workflow with score >= 700 → context.score=750 → expect true branch |
| AC4 | Decision nodes return approval config | ✅ | reach approved node → expect paymentMethods, limit, paymentTerm |
| AC5 | Decision nodes return denial | ✅ | reach denied node → expect { decision: 'denied' } |
| AC6 | Context variables are interpolated | ✅ | use {{ $context.cnpj }} in condition → expect it replaced |
| AC7 | Bureau variables are interpolated | ✅ | use {{ $serasa.score }} in condition → expect it evaluated |
| AC8 | Test workflow button works | ✅ | click "Testar" in editor → fill context → expect result displayed |
| AC9 | Execution logs are created | ✅ | execute workflow → expect log entry with trace |
| AC10 | Invalid workflow returns error | ✅ | POST with invalid id → expect 404 |
| AC11 | Inactive workflow returns error | ✅ | POST to inactive workflow → expect 403 |

---

## Tasks

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| C1 | Create `workflow_executions` table migration | pending | none |
| C2 | Create Workflow Execution Engine | pending | none |
| C3 | Create API Route Handler | pending | C1, C2 |
| C4 | Create Test Workflow UI | pending | C3 |
| C5 | Create E2E tests for Milestone C | pending | C4 |

---

## Task C1: Create `workflow_executions` Table Migration

**Status:** complete
**Depends On:** none

### Deliverable
Migration creates `workflow_executions` table for logging API calls and traces.

### Guidance
- **Schema**:
  - `id` (UUID, PK, default gen_random_uuid())
  - `workflow_id` (UUID, FK workflows.id, ON DELETE SET NULL)
  - `status` (ENUM: 'running', 'completed', 'failed')
  - `input_context` (JSONB) - the context passed to API
  - `output_decision` (JSONB) - the final decision response
  - `trace` (JSONB) - array of node execution steps
  - `duration_ms` (INTEGER) - total execution time
  - `error_message` (TEXT, nullable)
  - `created_at` (TIMESTAMPTZ, default now())
- **RLS**:
  - Enable RLS
  - Policy: authenticated users can SELECT their executions
  - Future: restrict by tenant
- **Index**: `workflow_id`, `created_at`
- **Files**: `supabase/migrations/[timestamp]_create_workflow_executions.sql`

### Notes
⚠️ ON DELETE SET NULL preserves execution history if workflow is deleted
⚠️ trace array enables debugging: [{nodeId, type, input, output, durationMs}]

---

## Task C2: Create Workflow Execution Engine

**Status:** complete
**Depends On:** none

### Deliverable
Pure TypeScript engine that executes a workflow graph and returns a decision.

### Guidance
- **Engine Functions**:
  - `executeWorkflow(workflow, nodes, connections, context)` - Main entry
  - `executeNode(node, context, bureauData)` - Execute single node
  - `evaluateConditions(conditions, context)` - Evaluate logic node
  - `interpolateVariables(template, context)` - Replace `{{ $x.y }}` patterns
  - `mockBureauCall(bureauId)` - Return mock data for bureau
- **Execution Flow**:
  1. Start from 'start' node
  2. Follow connections, execute nodes in order
  3. For bureau nodes: get mock data, add to context
  4. For logic nodes: evaluate conditions, follow true/false branch
  5. For decision nodes: return decision with config
- **Context Structure**:
  ```typescript
  {
    $context: { cnpj, requestedLimit, ... },
    $serasa: { score, hasRestrictions, ... },
    $spc: { ... },
    ...
  }
  ```
- **Files**:
  - `src/lib/credit-engine/engine.ts`
  - `src/lib/credit-engine/condition-evaluator.ts`
  - `src/lib/credit-engine/variable-interpolator.ts`
  - `src/lib/credit-engine/mock-bureaus.ts`

### Notes
⚠️ Engine should be pure function (no side effects) for testability
⚠️ Interpolator must validate field paths to prevent injection

---

## Task C3: Create API Route Handler

**Status:** complete
**Depends On:** C1, C2

### Deliverable
Next.js API route at `/api/credit/[workflowId]/route.ts`.

### Guidance
- **Route**: `POST /api/credit/[workflowId]`
- **Request Body**:
  ```json
  {
    "context": {
      "cnpj": "12.345.678/0001-99",
      "requestedLimit": 50000,
      "segment": "premium"
    }
  }
  ```
- **Response (approved)**:
  ```json
  {
    "decision": "approved",
    "paymentMethods": ["pix", "boleto", "credit_card"],
    "limit": 50000,
    "paymentTerm": 30,
    "executionId": "uuid",
    "trace": [...]
  }
  ```
- **Response (denied/manual_review)**:
  ```json
  {
    "decision": "denied" | "manual_review",
    "executionId": "uuid",
    "trace": [...]
  }
  ```
- **Validation**:
  - Check workflow exists and is active
  - Validate context with Zod
  - Rate limiting (future)
- **Logging**: Create execution record with trace
- **Files**: `src/app/api/credit/[workflowId]/route.ts`

### Notes
⚠️ Only active workflows can be executed via API
⚠️ Draft workflows can be executed via "Testar" in UI (different endpoint)

---

## Task C4: Create Test Workflow UI

**Status:** complete
**Depends On:** C3

### Deliverable
Modal in editor to test workflow with custom context.

### Guidance
- **UI**:
  - "Testar" button in editor header
  - Modal with:
    - JSON editor or form for context input
    - Pre-filled with example context
    - "Executar" button
    - Results panel showing:
      - Decision (with badge: success=approved, critical=denied, warning=manual)
      - Approval config (if approved)
      - Execution trace (expandable)
      - Duration
- **API Call**: POST to `/api/credit/[workflowId]/test` (allows draft)
- **Files**:
  - `src/components/features/credit-engine/test-workflow-modal.tsx`
  - `src/app/api/credit/[workflowId]/test/route.ts`

### Notes
⚠️ Test endpoint differs from production: allows draft status
⚠️ Trace display helps debugging workflow logic

---

## Task C5: Create E2E Tests for Milestone C

**Status:** complete
**Depends On:** C4

### Deliverable
Playwright E2E tests and API tests covering all acceptance criteria.

### Guidance
- **Test files**:
  - `tests/credit-engine/execution.spec.ts` (UI tests)
  - `tests/credit-engine/api.spec.ts` (API tests)
- **Setup**: Create test workflow with complete node graph
- **API Tests**:
  - AC1: Execute workflow
  - AC2: Bureau mock data
  - AC3: Logic evaluation (true branch)
  - AC3b: Logic evaluation (false branch)
  - AC4: Approved decision
  - AC5: Denied decision
  - AC6: Context interpolation
  - AC7: Bureau interpolation
  - AC10: Invalid workflow
  - AC11: Inactive workflow
- **UI Tests**:
  - AC8: Test modal flow
  - AC9: Execution logs created
- **Cleanup**: Delete test data after tests

### Notes
⚠️ API tests can use fetch directly (no browser needed)
⚠️ Create multiple test workflows for different scenarios

---

## Requirements Traceability

| Acceptance Criterion | Verified By Task(s) |
|---------------------|---------------------|
| AC1 | C2, C3, C5 |
| AC2 | C2, C5 |
| AC3 | C2, C5 |
| AC4 | C2, C3, C5 |
| AC5 | C2, C3, C5 |
| AC6 | C2, C5 |
| AC7 | C2, C5 |
| AC8 | C4, C5 |
| AC9 | C1, C3, C5 |
| AC10 | C3, C5 |
| AC11 | C3, C5 |

---

## API Documentation Example

### Execute Workflow

```http
POST /api/credit/{workflowId}
Content-Type: application/json

{
  "context": {
    "cnpj": "12.345.678/0001-99",
    "requestedLimit": 50000,
    "segment": "premium"
  }
}
```

### Response - Approved

```json
{
  "decision": "approved",
  "paymentMethods": ["pix", "boleto", "credit_card"],
  "limit": 50000,
  "paymentTerm": 30,
  "executionId": "550e8400-e29b-41d4-a716-446655440000",
  "trace": [
    {
      "nodeId": "start-1",
      "type": "start",
      "durationMs": 1
    },
    {
      "nodeId": "bureau-1",
      "type": "bureau",
      "bureauId": "serasa",
      "output": { "score": 720, "hasRestrictions": false },
      "durationMs": 150
    },
    {
      "nodeId": "logic-1",
      "type": "logic",
      "condition": "{{ $serasa.score }} >= 700",
      "result": true,
      "durationMs": 2
    },
    {
      "nodeId": "decision-approved",
      "type": "decision",
      "decisionType": "approved",
      "durationMs": 1
    }
  ]
}
```

### Response - Denied

```json
{
  "decision": "denied",
  "executionId": "550e8400-e29b-41d4-a716-446655440001",
  "trace": [...]
}
```

### Error Responses

```json
// 404 - Workflow not found
{ "error": "Workflow not found", "code": "WORKFLOW_NOT_FOUND" }

// 403 - Workflow inactive
{ "error": "Workflow is not active", "code": "WORKFLOW_INACTIVE" }

// 400 - Invalid context
{ "error": "Invalid context", "code": "INVALID_CONTEXT", "details": [...] }
```

