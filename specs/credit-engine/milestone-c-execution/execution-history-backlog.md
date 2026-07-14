# Execution History Feature - Backlog

Generated: 2025-12-03
Mockup: `src/app/mockups/execution-history/`
Parent Milestone: C (Execution Engine)
Type: Enhancement

---

## Feature: Execution History

As a **credit analyst**,
When I click the clock icon in the workflow editor header,
I expect a **full-screen modal with the complete history of executions, including search, filters, date range, pagination, and CSV export**,
So that I can **audit decisions, debug issues, analyze workflow performance, and generate reports**.

---

## Acceptance Criteria (E2E Tests)

| ID | Criterion | E2E? | Test Steps |
|----|-----------|------|------------|
| AC1 | Clock button opens execution history modal | ✅ | click clock icon in header → expect full-screen modal with history |
| AC2 | Execution list shows paginated results | ✅ | open modal → expect 25 items per page → expect pagination controls |
| AC3 | Search by CNPJ filters results | ✅ | type CNPJ in search → expect filtered list → expect pagination updated |
| AC4 | Filter by decision type works | ✅ | click "Aprovadas" filter → expect only approved executions |
| AC5 | Date range filter works | ✅ | select "Últimos 7 dias" → expect only recent executions |
| AC6 | Clicking row expands detail panel | ✅ | click execution row → expect context JSON visible → expect trace visible |
| AC7 | Trace steps are expandable | ✅ | click trace step → expect bureau/condition details visible |
| AC8 | Pagination navigates correctly | ✅ | click next page → expect different items |
| AC9 | Stats header shows accurate counts | ✅ | view header → expect total, approved, denied, manual_review counts |
| AC10 | Empty state shows when no results | ✅ | search non-existent CNPJ → expect empty state message |
| AC11 | Filters reset page to 1 | ✅ | go to page 3 → change filter → expect page 1 |
| AC12 | Test executions show "Teste" badge | ✅ | execute test → view history → expect "T" badge on test executions |
| AC13 | Export CSV downloads file | ✅ | click "Exportar CSV" → expect file download with current filters |
| AC14 | Modal closes with X or Escape | ✅ | press Escape → expect modal closed → click X → expect modal closed |

---

## Tasks

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| EH1 | Add CNPJ search index to workflow_executions | complete | none |
| EH2 | Create Execution History Server Actions | complete | EH1 |
| EH3 | Create Execution History Modal Component | complete | EH2 |
| EH4 | Add History Button to Workflow Editor | complete | EH3 |
| EH5 | Create CSV Export Action | complete | EH2 |
| EH6 | Create E2E Tests | complete | EH4, EH5 |

---

## Task EH1: Add CNPJ Search Index to workflow_executions

**Status:** complete
**Depends On:** none

### Deliverable
Migration adds GIN index for JSONB search on input_context.cnpj field.

### Guidance
- **Migration**: Add functional index for CNPJ search performance
- **Index Type**: GIN index on `input_context->>'cnpj'` for text search
- **Also Add**: Index on `(workflow_id, created_at DESC)` for efficient pagination
- **Files**: `supabase/migrations/[timestamp]_add_execution_search_indexes.sql`

### Notes
⚠️ GIN index enables fast ILIKE searches on JSONB field
⚠️ Test index performance with EXPLAIN ANALYZE before/after

---

## Task EH2: Create Execution History Server Actions

**Status:** complete
**Depends On:** EH1

### Deliverable
Server Actions for querying executions with filters, search, pagination, and date range.

### Guidance
- **Actions**:
  - `getWorkflowExecutions(workflowId, filters)` - Returns paginated list
  - `getExecutionStats(workflowId, filters)` - Returns count by decision type (respects date filter)
- **Filters**:
  - `decision`: 'all' | 'approved' | 'denied' | 'manual_review'
  - `search`: CNPJ partial match (strip formatting)
  - `dateRange`: 'all' | '7d' | '30d' | '90d' | { start: Date, end: Date }
  - `page`: number (1-indexed)
  - `pageSize`: number (default 25, max 100)
- **Response**:
  ```typescript
  {
    data: ExecutionRecord[],
    pagination: { page, pageSize, total, totalPages },
    stats: { total, approved, denied, manual_review }
  }
  ```
- **Date Filter Logic**:
  - '7d': `created_at >= NOW() - INTERVAL '7 days'`
  - '30d': `created_at >= NOW() - INTERVAL '30 days'`
  - '90d': `created_at >= NOW() - INTERVAL '90 days'`
  - Custom: `created_at BETWEEN start AND end`
- **Pattern**: Result pattern with success/error/code
- **Files**: `src/actions/workflow-executions.ts`

### Notes
⚠️ CNPJ search must strip dots, dashes, slashes before comparing
⚠️ Include `is_test` flag derived from API route used (`/test` vs `/`)
⚠️ Stats must respect date filter to show accurate counts for filtered period

---

## Task EH3: Create Execution History Modal Component

**Status:** complete
**Depends On:** EH2

### Deliverable
Full-screen modal with execution list, filters, detail panel, pagination, and export.

### Guidance
- **Components**:
  - `ExecutionHistoryModal` - Full-screen modal container (isOpen, onClose props)
  - `ExecutionFilters` - Search input + decision filter pills + date range dropdown
  - `ExecutionTable` - Table header + rows
  - `ExecutionRow` - Compact row (CNPJ, badge, limit, duration, date)
  - `ExecutionDetailPanel` - Expandable panel with context, trace
  - `ExecutionPagination` - Navigation controls with item count
  - `ExportButton` - "Exportar CSV" button (calls EH5 action)
- **Modal Layout**:
  - Header: Title + workflow name + stats + X close button
  - Filters row: Search, Decision pills, Date range dropdown, Export button
  - Table: Full height with scroll
  - Footer: Pagination
- **Date Range Options**:
  - "Todas" (all time)
  - "Últimos 7 dias"
  - "Últimos 30 dias"
  - "Últimos 90 dias"
- **State**: Local state (modal doesn't persist in URL)
- **UI Behavior**:
  - Click row → toggle detail panel inline
  - Change filter → reset to page 1
  - Search debounce: 300ms
  - Escape key → close modal
- **Design System**: Use Modal, Badge, Button, Label, DropdownMenu from `@/components/ui`
- **Files**: `src/components/features/credit-engine/execution-history-modal.tsx`

### Notes
⚠️ Modal should use createPortal for proper z-index stacking
⚠️ Trace steps must be individually expandable (accordion pattern)
⚠️ Mobile: Use responsive table with horizontal scroll

---

## Task EH4: Add History Button to Workflow Editor

**Status:** complete
**Depends On:** EH3

### Deliverable
Clock icon button in editor header that opens the execution history modal.

### Guidance
- **Location**: Top-right of editor header, next to existing action buttons
- **Icon**: Clock icon (from lucide-react)
- **Behavior**: Click → opens ExecutionHistoryModal
- **Button Style**: IconButton with tooltip "Histórico de Execuções"
- **State**: Modal open state managed by parent component
- **Files**: 
  - `src/components/features/credit-engine/workflow-editor.tsx` (add button)
  - `src/app/[id]/edit/page.tsx` (add modal + state)

### Notes
⚠️ Button should show execution count badge if > 0 executions exist
⚠️ Disable button for new/unsaved workflows

---

## Task EH5: Create CSV Export Action

**Status:** complete
**Depends On:** EH2

### Deliverable
Server Action that generates CSV file from filtered executions.

### Guidance
- **Action**: `exportExecutionsCSV(workflowId, filters)` - Returns CSV string or blob URL
- **CSV Columns**:
  - ID
  - Data/Hora
  - CNPJ
  - Decisão
  - Limite (R$)
  - Prazo (dias)
  - Métodos de Pagamento
  - Duração (ms)
  - Tipo (Produção/Teste)
- **Filters Applied**: Same as list (decision, search, dateRange)
- **Limit**: Max 10.000 rows per export (prevent memory issues)
- **Format**: UTF-8 BOM for Excel compatibility with Brazilian characters
- **Filename**: `execucoes-{workflowName}-{date}.csv`
- **Files**: `src/actions/workflow-executions.ts` (add function)

### Notes
⚠️ Use streaming for large exports if possible
⚠️ Include UTF-8 BOM (`\uFEFF`) for proper Excel encoding
⚠️ Format currency as number (not R$ string) for Excel calculations

---

## Task EH6: Create E2E Tests

**Status:** complete
**Depends On:** EH4, EH5

### Deliverable
Playwright E2E tests covering all acceptance criteria.

### Guidance
- **Test File**: `tests/credit-engine/execution-history.spec.ts`
- **Setup**: 
  - Use existing test workflow
  - Execute workflow multiple times (via API) to create history
  - Mix approved/denied/manual_review decisions
  - Include both test and production executions
- **Test Cases**:
  - AC1: Clock button opens modal
  - AC2: List pagination
  - AC3: CNPJ search
  - AC4: Decision filter
  - AC5: Date range filter
  - AC6: Row expand
  - AC7: Trace expand
  - AC8: Page navigation
  - AC9: Stats accuracy
  - AC10: Empty state
  - AC11: Filter resets page
  - AC12: Test badge display
  - AC13: CSV export download
  - AC14: Modal close (X and Escape)
- **Cleanup**: Delete test execution records after suite

### Notes
⚠️ Create helper function to generate test executions via API
⚠️ Test CSV download by checking response headers
⚠️ Test date filter with executions at different dates

---

## Requirements Traceability

| Acceptance Criterion | Verified By Task(s) |
|---------------------|---------------------|
| AC1 | EH3, EH4, EH6 |
| AC2 | EH2, EH3, EH6 |
| AC3 | EH1, EH2, EH3, EH6 |
| AC4 | EH2, EH3, EH6 |
| AC5 | EH2, EH3, EH6 |
| AC6 | EH3, EH6 |
| AC7 | EH3, EH6 |
| AC8 | EH2, EH3, EH6 |
| AC9 | EH2, EH3, EH6 |
| AC10 | EH3, EH6 |
| AC11 | EH3, EH6 |
| AC12 | EH2, EH3, EH6 |
| AC13 | EH5, EH6 |
| AC14 | EH3, EH6 |

---

## Edge Cases & UX Clarifications

### Confirmed Behaviors:
1. **Search debounce**: 300ms delay before filtering
2. **CNPJ format**: Accept any format (with/without dots, dashes)
3. **Empty search**: Shows all results (no filter applied)
4. **Page overflow**: If page > totalPages, show page 1
5. **Row collapse**: Clicking expanded row collapses it
6. **Multiple expanded**: Only one row expanded at a time

### Decisions Confirmed (2025-12-03):
1. **Location**: ✅ Botão com ícone de relógio no header do editor → abre modal full-screen
2. **Date range**: ✅ Sim, filtro por período (7d, 30d, 90d, todas)
3. **Export**: ✅ Sim, exportar CSV com filtros aplicados
4. **Real-time**: 📋 Backlog futuro (não implementar agora)

### Future Enhancements (Backlog):
- Real-time updates via websocket quando nova execução ocorrer
- Filtro por período customizado (date picker)
- Gráficos de tendência (aprovações/negações por dia)

---

## API Response Example

### getWorkflowExecutions Response

```typescript
{
  success: true,
  data: {
    executions: [
      {
        id: "exec-000001",
        executedAt: "2025-12-03T14:32:00Z",
        decision: "approved",
        durationMs: 53,
        context: { cnpj: "12.345.678/0001-99", requestedLimit: 50000, segment: "premium" },
        limit: 50000,
        paymentTerm: 30,
        paymentMethods: ["pix", "boleto"],
        isTest: false,
        trace: [
          { nodeId: "start-1", nodeLabel: "Início", type: "start", durationMs: 0 },
          { nodeId: "bureau-1", nodeLabel: "Consulta Serasa", type: "bureau", bureauId: "serasa", durationMs: 1, output: { score: 780 } },
          { nodeId: "logic-1", nodeLabel: "Score >= 700?", type: "logic", condition: "score >= 700", result: true, durationMs: 0 },
          { nodeId: "decision-1", nodeLabel: "Aprovação", type: "decision", decisionType: "approved", durationMs: 0 }
        ]
      }
    ],
    pagination: {
      page: 1,
      pageSize: 25,
      total: 1247,
      totalPages: 50
    },
    stats: {
      total: 1247,
      approved: 434,
      denied: 426,
      manual_review: 387
    }
  }
}
```

---

## Performance Considerations

| Operation | Expected Time | Mitigation |
|-----------|---------------|------------|
| List 25 items | < 100ms | Index on (workflow_id, created_at DESC) |
| CNPJ search | < 200ms | GIN index on input_context->>'cnpj' |
| Stats count | < 50ms | Simple COUNT with WHERE workflow_id |
| Filter change | < 100ms | Same indexes, client-side debounce |

### For 100k+ executions:
- Server-side pagination (never load all)
- Consider materialized view for stats if slow
- Add cache for stats (TTL 60s) if needed

