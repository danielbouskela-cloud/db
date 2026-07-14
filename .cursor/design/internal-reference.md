# Internal Product Reference

This document captures the visual identity, interaction patterns, and tone of voice from our existing products. Use this as the primary reference for maintaining brand consistency across new features.

> **Important**: When building mockups, read `assets/index.md` to find relevant screenshots, then load those specific files for visual comparison.

---

## Visual Identity

### Overall Aesthetic

Our products have a **professional, trustworthy, and modern** aesthetic. Key characteristics:

- **Clean and Airy**: Generous whitespace, not cramped
- **Business-Appropriate**: Professional without being corporate/stiff
- **Techy but Approachable**: Modern UI patterns without intimidating complexity
- **Confident**: Bold typography for key information, clear hierarchy

### Color Personality

| Color | Emotional Association | Usage |
|-------|----------------------|-------|
| **Dark Navy** (`#17274f`) | Trust, stability, professionalism | Primary CTAs, headers |
| **Blue** (`#2563eb`) | Reliability, action, links | Secondary actions, interactive elements |
| **White/Light Gray** | Cleanliness, openness | Backgrounds, cards |
| **Green** | Success, growth, money | Positive states, approvals |
| **Yellow/Amber** | Attention, caution | Warnings, pending states |
| **Red/Coral** | Urgency, importance | Errors, cancellations, promotional prices |

### Visual Characteristics Observed

1. **Soft Rounded Corners**: Cards and buttons use `rounded-lg` (12px), not sharp or overly pill-shaped
2. **Subtle Shadows**: Light drop shadows (`shadow-sm`) for cards, never heavy shadows
3. **Clean Borders**: Thin, light gray borders to define sections
4. **Product Photography**: Real product images, not illustrations for catalog items
5. **Icon Style**: Line icons (Lucide), consistent stroke weight, not filled
6. **Avatar Pairs**: Two-initial avatars for user/entity assignment (e.g., "CP", "VA")

---

## Typography Personality

### Heading Style

- **Bold and Confident**: Headings use semibold/bold weight
- **Dark Color**: `foreground` (#1e293b) for maximum contrast
- **Clear Hierarchy**: Significant size difference between levels

### Body Text Style

- **Comfortable Reading**: 14-16px body text, adequate line height
- **Secondary Info is Muted**: Use `muted-foreground` for supporting text
- **Numbers Stand Out**: Prices and quantities often bold or colored

### Price Display Pattern

```
Current Price (prominent):     R$ 7,59 / pet
Original Price (crossed out):  R$ 8,29 / pet
Discount Badge:                -8%
Total:                         Total R$ 151,81
```

- Current price: Bold, blue (`#2563eb`) or primary color
- Original price: Smaller, muted, strikethrough
- Discount: Small badge, green or blue background
- Total: Larger, bold, sometimes different color

---

## Copy & Tone of Voice

### Overall Tone

- **Direct**: Get to the point, no fluff
- **Professional**: Business-appropriate but not stiff
- **Helpful**: Guide users toward success
- **Confident**: Clear statements, not hedging language

### Language Patterns

#### CTAs (Call-to-Action)

| Good | Avoid |
|------|-------|
| "Adicionar produto" | "Clique aqui para adicionar" |
| "Gerar venda" | "Gerar nova venda agora" |
| "Confirmar pedido" | "Confirmar e fazer o pedido" |
| "Continuar" | "Prosseguir para próxima etapa" |
| "Salvar" | "Salvar alterações" |
| "Editar" | "Editar informações" |

**Pattern**: Verb + Object (when needed). Keep it short.

#### Labels & Headings

| Context | Example |
|---------|---------|
| Section headers | "Dados gerais", "Produtos", "Logística" |
| Form labels | "Nome completo", "Email", "Telefone", "CNPJ" |
| Status labels | "Em aprovação", "Aprovada", "Cancelada", "Pago" |
| Empty states | "Nenhum boleto pendente para se preocupar" |

**Pattern**: Noun phrases for labels, friendly for empty states.

#### Informational Text

| Type | Example |
|------|---------|
| Helper text | "Endereços disponíveis no cadastro do cliente" |
| Warnings | "Esta reserva não garante a compra" |
| Success | "Parabéns, continue assim!" |
| Instructions | "Clique para fazer upload ou arraste o arquivo" |

**Pattern**: Clear, actionable, reassuring.

#### Numbers & Dates

| Format | Example |
|--------|---------|
| Currency | R$ 549.285,20 (Brazilian format with dots and comma) |
| Dates | 28/11/2025 or "28 Nov 2025" or "Amanhã, 29 de novembro" |
| Percentages | 6,97% (comma as decimal separator) |
| IDs | ATA1183, CB91C41 (alphanumeric, uppercase) |

### Words We Use

| Concept | Our Word |
|---------|----------|
| Shopping cart | Carrinho |
| Checkout | Finalizar compra / Reservar |
| Order | Pedido |
| Delivery | Entrega |
| Supplier | Fornecedor |
| Customer | Cliente |
| Invoice | Nota fiscal / NF |
| Payment slip | Boleto |
| Credit limit | Limite de crédito |
| Quote/Proposal | Cotação / Proposta |
| Sale | Venda |

### Error Messages

- **Be specific**: "Request failed with status code 400" (though friendlier is better)
- **Provide context**: "O valor do seu pedido pode ser ajustado após a pesagem dos itens"
- **Suggest action**: When possible, tell users what to do next

---

## Layout Patterns

### Mobile App Structure

```
┌─────────────────────────────┐
│      Status Bar             │
├─────────────────────────────┤
│  ← Title              (?)   │  <- Navigation header
├─────────────────────────────┤
│                             │
│                             │
│      Content Area           │  <- Scrollable content
│                             │
│                             │
├─────────────────────────────┤
│  [ Primary CTA Button ]     │  <- Sticky bottom
└─────────────────────────────┘
```

**Key patterns**:
- Back arrow on left, title centered, help/action on right
- Content scrolls, CTA stays fixed
- Full-width buttons at bottom

### Desktop Back-office Structure

```
┌────────┬────────────────────────────────────┐
│        │  Breadcrumb / Title      [ CTA ]   │
│  Nav   ├────────────────────────────────────┤
│  Bar   │  Tab Navigation                    │
│        ├────────────────────────────────────┤
│        │                                    │
│        │  Main Content Area                 │
│        │                                    │
│        │                                    │
└────────┴────────────────────────────────────┘
```

**Key patterns**:
- Collapsible sidebar with icons + labels
- Tab navigation for related views
- Primary CTA in top-right
- Full-width content area

### Desktop Detail Page (Two-Column)

```
┌────────┬─────────────────────┬──────────────┐
│        │  ← Title    [Edit] [+ Action]      │
│  Nav   ├─────────────────────┬──────────────┤
│        │                     │              │
│        │  Main Content       │  Sidebar     │
│        │  (2/3 width)        │  (1/3 width) │
│        │                     │              │
│        │  - Section 1        │  - Summary   │
│        │  - Section 2        │  - Actions   │
│        │  - Activity         │              │
│        │                     │              │
└────────┴─────────────────────┴──────────────┘
```

**Key patterns**:
- Back navigation to list view
- Actions in header
- Main content in wider column
- Summary/status in narrower sidebar
- Activity/comments at bottom of main

---

## Component Patterns from Our Products

### Status Badges

| Status | Variant | Background | Text |
|--------|---------|------------|------|
| Em aprovação | `caution` | Yellow/amber | Dark |
| Aprovada | `success` | Green | White |
| Cancelada | `critical` | Red | White |
| Pedido confirmado | `info` (outline) | Transparent | Blue |
| Pago | `success` | Green | Dark/White |

### Data Tables

- **Header**: Muted background, left-aligned text
- **Rows**: Alternating white/light gray optional
- **Actions**: Icon buttons on right side
- **Selection**: Checkbox on left if bulk actions needed
- **Pagination**: Bottom right, "1 - 10 de 22"

### Cards

- **Background**: White (`bg-card`)
- **Border**: Light gray (`border border-border`)
- **Shadow**: Subtle (`shadow-sm`)
- **Corners**: Rounded (`rounded-lg`)
- **Padding**: `p-4` to `p-6`

### Forms

- **Labels**: Above inputs, `text-sm font-medium`
- **Inputs**: Full-width, `rounded-md`, border on focus
- **Required**: Asterisk after label
- **Helper text**: Below input, muted color
- **Errors**: Red border, red helper text

### Progress Indicators

- **Credit limit**: Horizontal bar, green fill on blue track
- **Order minimum**: Green progress bar with threshold marker
- **Price tiers**: Stepped dots with labels below

---

## Interaction Patterns

### Selection

- **Radio buttons**: For single selection (payment method, establishment)
- **Checkboxes**: For multi-selection or opt-in
- **Cards as buttons**: Entire card clickable for selection

### Navigation

- **Back arrow**: Top-left on mobile, breadcrumbs on desktop
- **Tabs**: For related views (Propostas/Vendas/Pedidos)
- **Dropdown menus**: For actions (Ações column in tables)
- **Sidebar**: For main navigation on desktop

### Feedback

- **Loading**: Show skeleton or spinner
- **Success**: Green checkmark, brief toast
- **Error**: Red banner with message, inline field errors
- **Warning**: Yellow/amber banner with context

### Mobile Gestures

- **Pull to refresh**: Standard for lists
- **Swipe**: Not heavily used (prefer explicit buttons)
- **Tap**: Primary interaction, large touch targets

---

## Design Quality Checklist

When reviewing a mockup against internal products, verify:

- [ ] Uses dark navy (`btn-primary-bg`) for primary CTAs
- [ ] Uses blue for secondary/tertiary actions
- [ ] Status badges match our variant system
- [ ] Typography follows size/weight hierarchy
- [ ] Cards have proper rounded corners and shadows
- [ ] Mobile has sticky bottom CTA
- [ ] Desktop has clear sidebar/content separation
- [ ] Empty states use illustrations
- [ ] Copy is direct and uses our vocabulary
- [ ] Numbers follow Brazilian formatting
- [ ] Spacing feels generous but not wasteful


