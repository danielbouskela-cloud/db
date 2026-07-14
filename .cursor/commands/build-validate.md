# Build Validate

Valide a feature através de testes automatizados e validação visual. A validação confirma que os acceptance criteria foram implementados corretamente.

---

## Inputs

**Feature única:**
- Backlog em `specs/[feature-name]/backlog.md`
- Testes em `tests/[feature-name].spec.ts`

**Milestone builds:**
- Backlog em `specs/[feature-name]/milestone-[x]-[name]/backlog.md`
- Testes em `tests/[feature-name]/[milestone].spec.ts`
- Milestone plan em `specs/[feature-name]/milestones.md`

**Comum:**
- Servidor rodando em `http://localhost:3000`

---

## Step 0: Automated Test Verification (FIRST)

**⚠️ Run automated tests BEFORE any manual validation.**

```bash
# For single feature
npm run test -- tests/[feature-name].spec.ts

# For milestone
npm run test -- tests/[feature-name]/[milestone].spec.ts
```

**If tests fail:** Go back to `/build-execute`. Do NOT proceed with validation.

**🔐 Se o erro for relacionado a auth:** Leia `.cursor/rules/702-auth-troubleshooting.mdc` PRIMEIRO e aplique os 3 fixes em ordem antes de tentar outras estratégias.

**If tests pass:** Continue to visual validation.

---

## Step 1: Carregar Acceptance Criteria

Read the backlog file:

```
read_file: specs/[feature-name]/backlog.md
```

Extract the **Acceptance Criteria** table. Visual validation will confirm these criteria beyond what automated tests can verify (UX quality, visual design, etc.).

---

## Step 2: Visual Validation of Acceptance Criteria

For each acceptance criterion, perform visual validation to confirm UX quality:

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

### 2.3 Execute Acceptance Criterion Actions

For each criterion, execute the test steps from the backlog:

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

Score the acceptance criterion:
- **PASS** ✅ - Criterion satisfied, UX is good
- **PARTIAL** ⚠️ - Works but UX needs improvement
- **FAIL** ❌ - Criterion not satisfied (should have been caught by tests)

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
**Branch:** {project-name}-{version}-{feature}-{model}-{cursor}
**Validated by:** Agent

---

## Automated Tests

| Test Suite | Status | Duration |
|------------|--------|----------|
| tests/[feature]/[milestone].spec.ts | ✅ [N]/[N] passing | [X]s |

---

## Acceptance Criteria Validation

| ID | Criterion | E2E Test | Visual Check | Notes |
|----|-----------|----------|--------------|-------|
| AC1 | Users can log in | ✅ | ✅ | Clean UX |
| AC2 | Invalid credentials show error | ✅ | ✅ | Message is clear |
| AC3 | Protected routes redirect | ✅ | ✅ | Smooth transition |

**Overall Status:** [PASS / NEEDS ATTENTION / FAIL]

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

## Issues Found (if any)

### Issue 1: [Title]
**Criterion:** AC[N]
**Expected:** [What should happen]
**Actual:** [What actually happened]
**Severity:** [Critical / Minor / UX Improvement]

---

## Recommendations

1. [Any issues that need fixing before shipping]
2. [Any UX improvements suggested for future iterations]
```

---

## Step 6: Apresentar Resultados

**Se tudo PASS (feature única):**
> ✅ **Validação Completa!**
> 
> **Automated Tests:** [N]/[N] passing
> **Acceptance Criteria:** [M]/[M] verified
> 
> Teste você mesmo em http://localhost:3000/[route]
> Quando satisfeito, use `/ship` para criar proposta.

**Se tudo PASS (milestone):**
> ✅ **Milestone [X] Validado!**
> 
> **Automated Tests:** [N]/[N] passing
> **Acceptance Criteria:** [M]/[M] verified
> 
> Entregue neste milestone:
> - [Lista do que foi construído]
> 
> Teste você mesmo em http://localhost:3000/[route]
> 
> Próximo: Milestone [Y] - [Nome]
> Continuar? [Sim / Pausar / Ajustar]

**Se PARTIAL ou FAIL:**
> ⚠️ **Problemas Encontrados**
> 
> **Automated Tests:** [N]/[M] passing
> **Visual Issues:** [lista]
> 
> Opções:
> a) Corrigir e re-validar
> b) Aceitar como está
> c) Discutir alternativas

**Último milestone completo:**
> 🎉 **Todos os milestones validados!**
> 
> Feature completa:
> - [N] milestones
> - [M] acceptance criteria verificados
> - [P] E2E tests passando
> 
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

- **Automated tests passing** (prerequisite confirmed)
- Relatório de validação com pass/fail para cada acceptance criterion
- Evidência de testes em múltiplos viewports
- Lista de problemas encontrados
- Pronto para teste do usuário

---

