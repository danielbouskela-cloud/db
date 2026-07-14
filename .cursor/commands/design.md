# Design

Crie um mockup visual usando nosso design system. Processo iterativo com autocrítica para garantir qualidade e consistência com a marca.

**UI Content**: Sempre em português (pt-BR)
**Technical artifacts**: Sempre em inglês (código, componentes, arquivos)

---

## Inputs
- Nome ou descrição da funcionalidade
- Opcional: imagens de referência, esboços, exemplos de concorrentes

---

## Phase 0: Coleta de Contexto

Before writing any code, gather design context:

### 0.1 Read Design References
1. **Read** `.cursor/design/principles.md` - Core design principles and color tokens
2. **Read** `.cursor/design/internal-reference.md` - Visual identity, copy/tone guidelines
3. **Skim** `.cursor/design/benchmarks.md` - Industry references for this feature type

### 0.2 Find Relevant Screenshots
1. **Read** `assets/index.md` to find screenshots matching the feature type
2. **Load only relevant screenshots** from `assets/` folder (use `read_file` on images)
3. Keep these loaded for visual comparison during iterations

### 0.3 Check Existing Components
- Read `src/components/ui/` to see available components
- Visit `/design-system` route in dev mode to see all variants
- **STRICT RULE**: If a component exists (Button, Badge, Banner, etc.), you MUST use it

---

## Phase 1: Implementação Inicial

### 1.1 Entender o Pedido
- Ask clarifying questions if the feature is vague
- Identify the key screens/states needed (empty state, loading, success, error)
- Map the feature to relevant screenshots from `assets/index.md`

### 1.2 Criar Mockup

**Location:** `src/app/mockups/[feature-name]/page.tsx`

> **Multi-App Workflow:** Mockups are stored in the project branch and preserved as permanent design references. They do NOT get merged to main - each branch contains its own mockups specific to that app.

- Create file at `src/app/mockups/[feature-name]/page.tsx`
- Use ONLY components from `@/components/ui`
- Use `lucide-react` for icons
- Mock all data inline (no API calls, no database)
- Apply patterns from loaded reference screenshots

### 1.3 Componentes Específicos
If you need a new component that doesn't exist in `@/components/ui`:
- Create it in `src/components/features/[feature-name]/`
- NEVER duplicate existing UI primitives
- Follow the same patterns as existing components

### 1.4 Regras de Estilo
- Use Tailwind utility classes only
- Use semantic colors from the theme (e.g., `bg-background`, `text-btn-primary-bg`)
- NEVER use arbitrary hex codes or standard Tailwind colors
- Mobile-first responsive design

---

## Phase 2: Agentic Feedback Loop / Loop de Feedback

Execute **3 iterations** to refine the design. Each iteration has a specific focus.

### Iteration 1: Design System Compliance

**Focus**: Verify correct usage of design system components and tokens.

**Actions**:
1. Use browser tools to view the mockup:
   - `mcp_cursor-ide-browser_browser_navigate` to `http://localhost:3000/mockups/[feature-name]`
   - `mcp_cursor-ide-browser_browser_snapshot` to capture current state
2. Check against `.cursor/design/principles.md`:
   - Are semantic color tokens used correctly?
   - Is spacing following the 8pt grid?
   - Is typography hierarchy clear?
3. Score **Design System Compliance** (1-10)
4. Fix any violations before proceeding

### Iteration 2: Brand Consistency & Benchmarks

**Focus**: Compare against internal products and industry benchmarks.

**Actions**:
1. Take browser snapshot at mobile viewport:
   - `mcp_cursor-ide-browser_browser_resize` to `{ width: 390, height: 844 }`
   - `mcp_cursor-ide-browser_browser_snapshot`
2. Compare visually against loaded screenshots from `assets/`
3. Check against `.cursor/design/internal-reference.md`:
   - Does it match our visual identity?
   - Is the copy/tone consistent with our products?
   - Are interaction patterns aligned?
4. Reference `.cursor/design/benchmarks.md` for industry patterns
5. Score **Brand Consistency** and **Benchmark Alignment** (1-10 each)
6. Refine design to better match internal products

### Iteration 3: Polish & Responsiveness

**Focus**: Pixel-perfect alignment, micro-interactions, responsive behavior.

**Actions**:
1. Test at multiple viewports:
   - Mobile: `{ width: 390, height: 844 }`
   - Tablet: `{ width: 768, height: 1024 }`
   - Desktop: `{ width: 1280, height: 800 }`
2. Use `mcp_cursor-ide-browser_browser_snapshot` at each size
3. Check:
   - Alignment and spacing consistency
   - Touch targets (min 44px on mobile)
   - Text wrapping and overflow
   - Empty states display correctly
4. Score **Visual Hierarchy** and **Mobile Responsiveness** (1-10 each)
5. Final polish and micro-interaction refinements

---

## Phase 3: Pontuação de Satisfação

After each iteration, score the design on 5 criteria (1-10 scale):

| Criteria | Description | Weight |
|----------|-------------|--------|
| **Design System Compliance** | Uses `@/components/ui` correctly, semantic tokens | 20% |
| **Visual Hierarchy** | Clear information architecture, F/Z patterns | 20% |
| **Brand Consistency** | Matches internal product aesthetic (compare to screenshots) | 25% |
| **Benchmark Alignment** | Follows industry best practices | 15% |
| **Mobile Responsiveness** | Works correctly at all breakpoints | 20% |

### Scoring Guide

| Score | Meaning |
|-------|---------|
| 9-10 | Exceptional - Ready to ship |
| 8 | Great - Minor polish only |
| 7 | Good - Some improvements needed |
| 5-6 | Acceptable - Notable gaps |
| < 5 | Needs work - Significant issues |

### Completion Threshold

**Target**: Average score >= **8/10**

If average is below 8 after 3 iterations:
1. Identify the lowest-scoring criteria
2. Do one more targeted iteration on that area
3. Re-score and proceed if >= 7.5

---

## Browser Testing Tools

Use these MCP browser tools during iterations:

```
# Navigate to mockup
mcp_cursor-ide-browser_browser_navigate(url: "http://localhost:3000/mockups/[feature-name]")

# Capture accessibility snapshot (better than screenshot for structure)
mcp_cursor-ide-browser_browser_snapshot()

# Resize viewport for responsive testing
mcp_cursor-ide-browser_browser_resize(width: 390, height: 844)  # Mobile
mcp_cursor-ide-browser_browser_resize(width: 768, height: 1024) # Tablet
mcp_cursor-ide-browser_browser_resize(width: 1280, height: 800) # Desktop

# Take visual screenshot if needed
mcp_cursor-ide-browser_browser_take_screenshot()

# Test interactions
mcp_cursor-ide-browser_browser_click(element: "button", ref: "[ref]")
mcp_cursor-ide-browser_browser_hover(element: "card", ref: "[ref]")
```

---

## Output

Mockup funcional em `http://localhost:3000/mockups/[feature-name]` com:
- Pontuação média >= 8/10
- Design responsivo testado em 3 viewports
- Consistência visual com produtos internos

**Note:** Mockups are preserved in the project branch as permanent design documentation. They are NOT deleted during `/ship` and serve as the visual contract for the implementation.

---

## Mensagem de Sucesso

```
✅ Seu mockup está pronto!

📊 Pontuações: Design System X/10 | Hierarquia Visual X/10 | Marca X/10 | Benchmarks X/10 | Mobile X/10 | **Média: X/10**

🔗 Veja em: /mockups/[feature-name]

Quando satisfeito, use `/build` para construir.
```

---

