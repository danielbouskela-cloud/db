# Build Validate

Valide a feature navegando como usuário e verificando critérios de aceitação de cada user story. Avaliação automatizada antes do teste final pelo usuário.

---

## Inputs

**Feature única:**
- User stories em `specs/[feature-name]/user-stories.md`

**Milestone builds:**
- User stories em `specs/[feature-name]/milestone-[x]/user-stories.md`
- Milestone plan em `specs/[feature-name]/milestones.md`

**Comum:**
- Servidor rodando em `http://localhost:3000`

---

## Pré-requisitos

Before starting validation:

1. **Ensure dev server is running:**
   ```bash
   npm run dev
   ```
   If not running, use `/run-server` first.

2. **Ensure tests are passing:**
   ```bash
   npm run test
   ```

---

## Step 1: Carregar User Stories

Read the user stories file:

```
read_file: specs/[feature-name]/user-stories.md
```

Extract all **Feature-Level User Stories** with their acceptance criteria.

---

## Step 2: Validar Cada User Story

For each feature-level user story, follow this process:

### 2.1 Navigate to Starting Point

Use browser tools to navigate:

```
mcp_cursor-ide-browser_browser_navigate(url: "http://localhost:3000/[route]")
```

### 2.2 Capture Initial State

Take a snapshot to understand the page structure:

```
mcp_cursor-ide-browser_browser_snapshot()
```

### 2.3 Execute User Story Actions

For the user story "When I [action sequence]", execute each action:

**Click actions:**
```
mcp_cursor-ide-browser_browser_click(element: "[description]", ref: "[ref from snapshot]")
```

**Type actions:**
```
mcp_cursor-ide-browser_browser_type(element: "[description]", ref: "[ref]", text: "[input]")
```

**Select actions:**
```
mcp_cursor-ide-browser_browser_select_option(element: "[description]", ref: "[ref]", values: ["[value]"])
```

**Wait for changes:**
```
mcp_cursor-ide-browser_browser_wait_for(text: "[expected text]")
```

### 2.4 Verify Expected Outcome

After executing actions, capture the result:

```
mcp_cursor-ide-browser_browser_snapshot()
```

Check if the "I expect [observable outcome]" is true.

### 2.5 Check Acceptance Criteria

For each acceptance criterion:
- [ ] Is the criterion satisfied?
- [ ] Can it be observed in the snapshot?
- [ ] Are there any unexpected behaviors?

### 2.6 Record Result

Score the user story:
- **PASS** ✅ - All acceptance criteria satisfied
- **PARTIAL** ⚠️ - Some criteria satisfied, others not
- **FAIL** ❌ - Critical criteria not satisfied

---

## Step 3: Testar Responsividade

For each key flow, test at multiple viewports:

### Mobile (390 x 844)
```
mcp_cursor-ide-browser_browser_resize(width: 390, height: 844)
mcp_cursor-ide-browser_browser_snapshot()
```

Check:
- [ ] Layout adapts correctly
- [ ] Touch targets are adequate (min 44px)
- [ ] No horizontal overflow
- [ ] Text is readable

### Tablet (768 x 1024)
```
mcp_cursor-ide-browser_browser_resize(width: 768, height: 1024)
mcp_cursor-ide-browser_browser_snapshot()
```

### Desktop (1280 x 800)
```
mcp_cursor-ide-browser_browser_resize(width: 1280, height: 800)
mcp_cursor-ide-browser_browser_snapshot()
```

---

## Step 4: Testar Edge Cases

Based on the PM's edge case analysis during planning, test:

### Empty States
- Navigate to feature with no data
- Verify empty state message appears
- Verify call-to-action is present (if applicable)

### Loading States
- Trigger data fetch
- Verify loading indicator appears
- Verify it clears when data loads

### Error States
- Trigger an error condition (if possible)
- Verify error message is user-friendly
- Verify recovery path exists

### Form Validation
- Submit with empty required fields
- Verify validation messages appear
- Verify valid submission succeeds

---

## Step 5: Gerar Relatório de Validação

Compile results into a structured report:

```markdown
# Validation Report: [Feature Name]

**Date:** [date]
**Branch:** feature/[feature-name]
**Validated by:** Agent

---

## Summary

| User Story | Status | Notes |
|------------|--------|-------|
| [Story 1 title] | ✅ PASS | All criteria met |
| [Story 2 title] | ⚠️ PARTIAL | [Issue found] |
| [Story 3 title] | ✅ PASS | All criteria met |

**Overall Status:** [PASS / NEEDS ATTENTION / FAIL]

---

## Detailed Results

### User Story 1: [Title]

**Status:** ✅ PASS

**Acceptance Criteria:**
- [x] Criterion 1 - Verified
- [x] Criterion 2 - Verified
- [x] Criterion 3 - Verified

**Evidence:** [Describe what was observed]

---

### User Story 2: [Title]

**Status:** ⚠️ PARTIAL

**Acceptance Criteria:**
- [x] Criterion 1 - Verified
- [ ] Criterion 2 - Issue found
- [x] Criterion 3 - Verified

**Issue:** [Describe the problem]
**Expected:** [What should happen]
**Actual:** [What actually happened]

---

## Responsive Testing

| Viewport | Status | Notes |
|----------|--------|-------|
| Mobile (390x844) | ✅ | Layout OK |
| Tablet (768x1024) | ✅ | Layout OK |
| Desktop (1280x800) | ✅ | Layout OK |

---

## Edge Cases

| Test | Status | Notes |
|------|--------|-------|
| Empty state | ✅ | Shows "No items yet" message |
| Loading state | ✅ | Spinner appears during fetch |
| Error state | ⚠️ | Error message could be clearer |
| Form validation | ✅ | All fields validate correctly |

---

## Recommendations

1. [Any issues that need fixing before shipping]
2. [Any improvements suggested for future iterations]
```

---

## Step 6: Apresentar Resultados

**Se tudo PASS (feature única):**
> ✅ Validação Completa! [N]/[N] user stories passando
> Teste você mesmo em http://localhost:3000/[route]
> Quando satisfeito, use `/ship` para criar proposta.

**Se tudo PASS (milestone):**
> ✅ Milestone [X] Validado! [N]/[N] user stories passando
> 
> Entregue neste milestone:
> - [Lista do que foi construído]
> 
> Teste você mesmo em http://localhost:3000/[route]
> 
> Próximo: Milestone [Y] - [Nome]
> Continuar? [Sim / Pausar / Ajustar]

**Se PARTIAL ou FAIL:**
> ⚠️ Problemas Encontrados: [N]/[M] passando
> Problemas: [lista de issues]
> Opções: a) Corrigir e re-validar b) Aceitar c) Discutir

**Último milestone completo:**
> 🎉 Todos os milestones validados!
> Feature completa: [N] milestones, [M] user stories
> Use `/ship` para criar proposta com todo o trabalho.

---

## Referência de Browser Tools

| Action | Tool | Example |
|--------|------|---------|
| Navigate | `browser_navigate` | `url: "http://localhost:3000"` |
| Snapshot | `browser_snapshot` | (no params) |
| Click | `browser_click` | `element: "Submit button", ref: "B1"` |
| Type | `browser_type` | `element: "Email input", ref: "I1", text: "test@test.com"` |
| Select | `browser_select_option` | `element: "Status dropdown", ref: "S1", values: ["active"]` |
| Wait | `browser_wait_for` | `text: "Success"` |
| Resize | `browser_resize` | `width: 390, height: 844` |
| Screenshot | `browser_take_screenshot` | `filename: "validation-1.png"` |

---

## Output

- Relatório de validação com pass/fail para cada user story
- Evidência de testes em múltiplos viewports
- Lista de problemas encontrados
- Pronto para teste do usuário

---

