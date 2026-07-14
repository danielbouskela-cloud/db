# Milestone B: Workflow Editor - Backlog

Generated: 2025-12-02
Mockup: `src/app/mockups/credit-engine/`
Milestone: B of 3

---

## Feature: Visual Workflow Editor

As a **credit analyst**,
When I edit a workflow,
I expect to **visually build the credit analysis flow using drag-and-drop nodes**,
So that I can **define the sequence of bureau calls, conditions, and decisions**.

---

## Acceptance Criteria (E2E Tests)

| ID | Criterion | E2E? | Test Steps |
|----|-----------|------|------------|
| AC1 | User can open workflow editor | ✅ | click "Editar" on workflow → expect canvas visible |
| AC2 | User can drag Bureau node to canvas | ✅ | drag "Consulta Bureau" from palette → drop on canvas → expect node created |
| AC3 | User can drag Logic node to canvas | ✅ | drag "Condição (If/Else)" from palette → drop on canvas → expect node created |
| AC4 | User can drag Decision node to canvas | ✅ | drag "Decisão Final" from palette → drop on canvas → expect node created |
| AC5 | User can configure Bureau node | ✅ | click bureau node → select "Serasa" → expect bureau name visible on node |
| AC6 | User can configure Logic node with conditions | ✅ | click logic node → add condition → select field → set operator/value → expect condition visible |
| AC7 | User can configure Decision node | ✅ | click decision node → select "Aprovado" → set limit/payment methods → expect config visible |
| AC8 | User can connect nodes | ✅ | drag from output handle to input handle → expect connection line visible |
| AC9 | Logic node shows true/false branches | ✅ | connect logic node → expect green (true) and red (false) connection handles |
| AC10 | User can save workflow | ✅ | make changes → click "Salvar" → refresh → expect changes persisted |
| AC11 | User can delete node | ✅ | select node → delete → expect node and connections removed |
| AC12 | User can return to list | ✅ | click "Voltar" → expect workflows list |

---

## Tasks

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| B1 | Create `workflow_nodes` table migration | complete | none |
| B2 | Create `workflow_connections` table migration | complete | B1 |
| B3 | Create Node/Connection Server Actions | complete | B1, B2 |
| B4 | Create Workflow Editor Page | complete | B3 |
| B5 | Create Node Components and Canvas | complete | B4 |
| B6 | Create Node Configuration Panels | complete | B5 |
| B7 | Create E2E tests for Milestone B | complete | B6 |

---

## Task B1: Create `workflow_nodes` Table Migration

**Status:** pending
**Depends On:** none

### Deliverable
Migration creates `workflow_nodes` table for storing nodes within workflows.

### Guidance
- **Schema**:
  - `id` (UUID, PK, default gen_random_uuid())
  - `workflow_id` (UUID, FK workflows.id, ON DELETE CASCADE)
  - `type` (ENUM: 'start', 'bureau', 'logic', 'decision')
  - `label` (TEXT, NOT NULL)
  - `position_x` (INTEGER, NOT NULL)
  - `position_y` (INTEGER, NOT NULL)
  - `config` (JSONB) - type-specific configuration:
    - bureau: { bureauId: string }
    - logic: { conditions: Condition[] }
    - decision: { decisionType, paymentMethods, limit, paymentTerm }
  - `created_at` (TIMESTAMPTZ, default now())
  - `updated_at` (TIMESTAMPTZ, default now())
- **RLS**:
  - Enable RLS
  - Policy: same as workflow (user can access nodes of accessible workflows)
- **Index**: `workflow_id` for fast lookup
- **Files**: `supabase/migrations/[timestamp]_create_workflow_nodes.sql`

### Notes
⚠️ CASCADE delete ensures nodes are removed when workflow is deleted
⚠️ config JSONB allows flexible node configurations per type

---

## Task B2: Create `workflow_connections` Table Migration

**Status:** pending
**Depends On:** B1

### Deliverable
Migration creates `workflow_connections` table for connections between nodes.

### Guidance
- **Schema**:
  - `id` (UUID, PK, default gen_random_uuid())
  - `workflow_id` (UUID, FK workflows.id, ON DELETE CASCADE)
  - `source_node_id` (UUID, FK workflow_nodes.id, ON DELETE CASCADE)
  - `target_node_id` (UUID, FK workflow_nodes.id, ON DELETE CASCADE)
  - `source_handle` (TEXT, nullable) - 'true' or 'false' for logic nodes
  - `created_at` (TIMESTAMPTZ, default now())
- **RLS**:
  - Enable RLS
  - Policy: same as workflow
- **Constraint**: UNIQUE(source_node_id, target_node_id, source_handle)
- **Index**: `workflow_id` for fast lookup
- **Files**: `supabase/migrations/[timestamp]_create_workflow_connections.sql`

### Notes
⚠️ source_handle distinguishes true/false branches from logic nodes
⚠️ No duplicate connections between same source/target

---

## Task B3: Create Node/Connection Server Actions

**Status:** pending
**Depends On:** B1, B2

### Deliverable
Server Actions for node and connection CRUD.

### Guidance
- **Actions**:
  - `getWorkflowWithNodes(id)` - Get workflow with all nodes and connections
  - `createNode(workflowId, data)` - Create node with type, label, position, config
  - `updateNode(id, data)` - Update node label, position, config
  - `deleteNode(id)` - Delete node (connections auto-cascade)
  - `createConnection(data)` - Create connection between nodes
  - `deleteConnection(id)` - Delete connection
  - `saveWorkflow(workflowId, nodes, connections)` - Batch save all changes
- **Pattern**: Result pattern with success/error/code
- **Validation**: Zod schemas for node config by type
- **Files**:
  - `src/actions/workflow-nodes.ts`
  - `src/lib/schemas/workflow-node.ts` (Zod schemas)

### Notes
⚠️ saveWorkflow should use transaction for atomic save
⚠️ Validate connection rules: start can only connect out, decision can only connect in

---

## Task B4: Create Workflow Editor Page

**Status:** pending
**Depends On:** B3

### Deliverable
Page at `/credit-engine/[id]/edit` with editor layout.

### Guidance
- **Layout**:
  - Header: "Voltar", workflow name, "Testar", "Ver API", "Salvar" buttons
  - Left sidebar: Node palette + bureaus list
  - Main: Canvas area with grid background
  - Right sidebar: Node configuration panel (when node selected)
- **Data**: Server component fetching workflow + nodes
- **State**: Client component for editor interactions
- **Files**:
  - `src/app/credit-engine/[id]/edit/page.tsx`
  - `src/components/features/credit-engine/workflow-editor.tsx`
  - `src/components/features/credit-engine/editor-sidebar.tsx`

### Notes
⚠️ Editor is a client component due to drag/drop interactions
⚠️ Initial data loaded via server, updates via Server Actions

---

## Task B5: Create Node Components and Canvas

**Status:** pending
**Depends On:** B4

### Deliverable
Canvas with draggable nodes and connection lines.

### Guidance
- **Components**:
  - `workflow-canvas.tsx` - Container with grid, handles drag events
  - `workflow-node.tsx` - Individual node with handles, drag support
  - `connection-lines.tsx` - SVG bezier curves between nodes
  - `node-palette.tsx` - Draggable node templates
- **Node Types** (visual style):
  - Start: Blue background, Zap icon
  - Bureau: Purple background, Database icon
  - Logic: Yellow background, Split icon, true/false handles
  - Decision: Green/Red/Orange by type, Check/X/Shield icons
- **Interactions**:
  - Drag node from palette to canvas
  - Drag node to reposition
  - Drag from output handle to create connection
  - Click node to select
- **Files**: `src/components/features/credit-engine/canvas/`

### Notes
⚠️ Use CSS transform for smooth dragging (not top/left)
⚠️ Connection creation requires mouse tracking for temp line

---

## Task B6: Create Node Configuration Panels

**Status:** pending
**Depends On:** B5

### Deliverable
Configuration panels for each node type.

### Guidance
- **Panels**:
  - `bureau-config.tsx` - Bureau selector (list of 5 bureaus)
  - `logic-config.tsx` - Condition builder with:
    - Field selector (dropdown with `{{ $nodeName.field }}` options)
    - Operator selector (based on field type)
    - Value input (text, number, boolean based on type)
    - Add/remove conditions
  - `decision-config.tsx` - Decision configurator with:
    - Decision type selector (Approved, Denied, Manual Review)
    - If approved: payment methods (checkboxes), limit (number), payment term (days)
- **Available Fields**: Computed from upstream bureau nodes + context
- **Variable Syntax**: `{{ $bureauId.fieldName }}` or `{{ $context.fieldName }}`
- **Files**: `src/components/features/credit-engine/config/`

### Notes
⚠️ Condition builder operators depend on field data type
⚠️ Available fields are dynamic based on workflow structure

---

## Task B7: Create E2E Tests for Milestone B

**Status:** pending
**Depends On:** B6

### Deliverable
Playwright E2E tests covering all acceptance criteria.

### Guidance
- **Test file**: `tests/credit-engine/editor.spec.ts`
- **Setup**: Create test workflow via API before tests
- **Tests**:
  - AC1: Open editor
  - AC2-4: Drag nodes to canvas
  - AC5: Configure bureau node
  - AC6: Configure logic node with conditions
  - AC7: Configure decision node
  - AC8: Connect nodes
  - AC9: Logic branches visible
  - AC10: Save and persist
  - AC11: Delete node
  - AC12: Return to list
- **Cleanup**: Delete test workflow after tests

### Notes
⚠️ Drag-and-drop tests may need special Playwright handling
⚠️ Use data-testid for node handles and canvas areas

---

## Requirements Traceability

| Acceptance Criterion | Verified By Task(s) |
|---------------------|---------------------|
| AC1 | B4, B7 |
| AC2 | B5, B7 |
| AC3 | B5, B7 |
| AC4 | B5, B7 |
| AC5 | B6, B7 |
| AC6 | B6, B7 |
| AC7 | B6, B7 |
| AC8 | B5, B7 |
| AC9 | B5, B7 |
| AC10 | B3, B4, B7 |
| AC11 | B3, B5, B7 |
| AC12 | B4, B7 |

