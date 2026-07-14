# Milestone Plan: Motor de Crédito

Generated: 2025-12-02
Mockup: `src/app/mockups/credit-engine/`

---

## Overview

- **Total milestones**: 3
- **Single branch**: `credit-engine-v1-motor-de-credito-claude-0.47`
- **Total tasks**: ~18 tasks
- **Total acceptance criteria**: ~24 E2E tests

---

## Milestones

### Milestone A: Foundation (Workflows + Bureaus)

**Entities**: `workflows`, `bureaus`

**Features**:
- Workflow list view com CRUD completo
- Bureaus configurados (seed data)
- Busca de workflows
- Status badges (active/draft/inactive)
- API endpoints básicos

**Testable independently**: ✅ Yes
**Dependencies**: None
**Estimated tasks**: 6

**Value delivered**: Usuário pode criar, editar, duplicar e excluir workflows. Lista de bureaus disponível.

---

### Milestone B: Workflow Editor (Nodes + Canvas)

**Entities**: `workflow_nodes`, `workflow_connections`

**Features**:
- Canvas com grid e zoom
- Node palette (drag & drop)
- Tipos de nós: Start, Bureau, Logic, Decision
- Configuração de nós (sidebar)
- Conexões entre nós (curved lines)
- Salvamento do workflow
- Logic gate com condition builder
- Decision node com payment config

**Testable independently**: ✅ Yes (depende de workflows existirem)
**Dependencies**: Milestone A
**Estimated tasks**: 7

**Value delivered**: Usuário pode montar workflows visualmente com nós conectados.

---

### Milestone C: Execution Engine (API + Runtime)

**Entities**: `workflow_executions`, `execution_logs`

**Features**:
- API endpoint para execução (`POST /api/credit/[workflowId]`)
- Engine de execução do workflow
- Variable interpolation (`{{ $nodeName.field }}`)
- Condition evaluator
- Mock bureau responses
- Execution trace/logs
- Test workflow UI

**Testable independently**: ✅ Yes (depende de workflows com nós)
**Dependencies**: Milestone A, Milestone B
**Estimated tasks**: 5

**Value delivered**: Workflows podem ser executados via API, retornando decisão de crédito.

---

## Dependency Graph

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  [A] Foundation          [B] Editor           [C] Engine    │
│  ───────────────         ─────────            ──────────    │
│                                                             │
│  ┌─────────────┐                                            │
│  │  workflows  │──────────┐                                 │
│  │   bureaus   │          │                                 │
│  └─────────────┘          ▼                                 │
│                    ┌─────────────────┐                      │
│                    │ workflow_nodes  │──────────┐           │
│                    │  connections    │          │           │
│                    └─────────────────┘          ▼           │
│                                          ┌────────────────┐ │
│                                          │  executions    │ │
│                                          │  engine/API    │ │
│                                          └────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘

Execution Order: A → B → C
```

---

## Execution Strategy

1. **Start Milestone A**: Create foundation tables, RLS, Server Actions, List UI
2. **Validate A**: E2E tests pass for workflow CRUD
3. **Start Milestone B**: Create editor with nodes, connections, save
4. **Validate B**: E2E tests pass for workflow editing
5. **Start Milestone C**: Create execution engine and API
6. **Validate C**: E2E tests pass for workflow execution

**Each milestone is merged to main before starting the next.**

---

## Risk Mitigation by Milestone

### Milestone A Risks
- **RLS complexity**: Use admin helper function pattern (see 700-database.mdc)
- **Status transitions**: Validate status changes server-side

### Milestone B Risks
- **Canvas performance**: Use CSS transforms, not re-renders for drag
- **Connection routing**: Start with simple bezier curves
- **State management**: Keep workflow state in URL + server, not local

### Milestone C Risks
- **Injection via variables**: Whitelist allowed operators, validate field paths
- **Bureau timeout**: Implement timeout + fallback responses
- **Concurrent execution**: Use database transactions for state

---

## Questions for Stakeholder (Before Starting)

Before starting Milestone A, confirm:

1. **Auth requirement**: Workflows são por usuário ou compartilhados?
2. **Bureaus**: São fixos (seed) ou usuário pode adicionar?
3. **Draft vs Active**: Workflow draft pode ser executado para teste?
4. **Audit**: Precisamos log de quem criou/editou workflows?
5. **Limites**: Máximo de nós por workflow? Rate limit na API?


