# Design Principles

This document defines the core design principles for our products. All mockups and UI implementations must follow these guidelines.

## 1. Color System

**Use semantic color tokens from `globals.css` only.** Never use arbitrary hex codes or default Tailwind colors.

### Primary Colors

| Token | Value | Usage |
|-------|-------|-------|
| `btn-primary-bg` | `#17274f` (Dark Navy) | Primary CTAs, headers |
| `btn-primary-text` | `#ffffff` | Text on primary buttons |
| `btn-secondary-text` | `#2563eb` (Blue) | Secondary actions, links |
| `foreground` | `#1e293b` (Slate 800) | Body text |
| `muted-foreground` | `#475569` (Slate 600) | Secondary text, labels |

### Semantic Status Colors

| Status | Background (Subtle) | Background (Strong) | Text |
|--------|---------------------|---------------------|------|
| Success | `badge-success-bg` | `badge-success-solid-bg` (#3a9029) | Green tones |
| Info | `badge-info-bg` | `badge-info-solid-bg` (#0caeeb) | Blue tones |
| Warning | `badge-warning-bg` | `badge-warning-solid-bg` (#f58a3d) | Orange tones |
| Caution | `badge-caution-bg` | `badge-caution-solid-bg` (#facc15) | Yellow/amber tones |
| Critical | `badge-critical-bg` | `badge-critical-solid-bg` (#dc2626) | Red tones |

### Color Composition Rules

1. **60-30-10 Rule**: 60% neutral (background, cards), 30% secondary (text, borders), 10% accent (CTAs, highlights)
2. **One Primary CTA per View**: Use `btn-primary-bg` sparingly - one main action per screen
3. **Status Colors for Meaning**: Use semantic colors to convey state, not decoration
4. **High Contrast**: Ensure WCAG AA compliance - dark text on light backgrounds, light text on dark buttons

---

## 2. Typography

### Font Family
- **Primary**: `TT Commons` (defined as `--font-sans` in globals.css)
- **Monospace**: Geist Mono (for code, IDs)

### Type Scale

| Level | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| Display | 32-48px | Bold (700) | 1.2 | Hero headlines |
| H1 | 24-32px | Bold (700) | 1.3 | Page titles |
| H2 | 20-24px | Semibold (600) | 1.4 | Section headers |
| H3 | 18px | Semibold (600) | 1.4 | Card titles |
| H4 | 16px | Semibold (600) | 1.5 | Subsections |
| Body | 14-16px | Regular (400) | 1.5-1.6 | Paragraph text |
| Small | 12-14px | Regular (400) | 1.5 | Captions, helper text |
| Caption | 10-12px | Medium (500) | 1.4 | Badges, labels |

### Typography Rules

1. **Hierarchy is King**: Use size, weight, and color to establish clear hierarchy
2. **Max 2-3 Font Sizes per Component**: Avoid visual noise
3. **Bold for Emphasis**: Use font-weight, not color, for emphasis within text
4. **Muted Secondary Info**: Use `text-muted-foreground` for supporting text

---

## 3. Spacing

### 8pt Grid System

All spacing should be multiples of 4px, with primary spacing values:

| Token | Value | Usage |
|-------|-------|-------|
| `gap-1` | 4px | Tight inline spacing (icon + text) |
| `gap-2` | 8px | Related elements |
| `gap-3` | 12px | Component internal padding |
| `gap-4` | 16px | Standard spacing |
| `gap-6` | 24px | Section spacing |
| `gap-8` | 32px | Large section breaks |
| `gap-12` | 48px | Page section separation |

### Spacing Patterns

1. **Consistent Padding**: Cards use `p-4` (16px) or `p-6` (24px)
2. **Vertical Rhythm**: Maintain consistent spacing between list items (`gap-3` or `gap-4`)
3. **Breathing Room**: Generous whitespace around CTAs and important content
4. **Mobile Adjustments**: Reduce spacing on mobile (e.g., `p-4 md:p-6`)

### Component Spacing

| Component | Internal Padding | External Margin |
|-----------|------------------|-----------------|
| Cards | `p-4` to `p-6` | `mb-4` |
| Buttons | `px-3 py-2` (sm), `px-4 py-2` (md), `px-6 py-3` (lg) | Context-dependent |
| Form Fields | `px-3 py-2` | `gap-4` between fields |
| Badges | `px-2 py-0.5` | Inline |
| Sections | - | `py-8` to `py-16` |

---

## 4. Visual Hierarchy

### Information Architecture

1. **F-Pattern for Content Pages**: Users scan left-to-right, then down
2. **Z-Pattern for Landing Pages**: Hero → Secondary → CTA → Footer
3. **Progressive Disclosure**: Show essential info first, details on demand
4. **Chunking**: Group related items in cards or sections

### Hierarchy Techniques

1. **Size**: Larger = more important
2. **Weight**: Bolder = more important
3. **Color**: Primary/accent colors draw attention
4. **Position**: Top-left is scanned first
5. **Whitespace**: Isolation creates focus

### Common Layouts

| Layout | Usage | Pattern |
|--------|-------|---------|
| Single Column | Mobile, forms, auth | Centered, max-width constrained |
| Two Column | Desktop detail pages | Main content (2/3) + Sidebar (1/3) |
| Three Column | Dashboards | Nav + Content + Actions |
| Grid | Product catalogs, features | 2-4 columns responsive |
| List | Settings, data tables | Full-width rows |

---

## 5. Components & Patterns

### Always Use Design System Components

Before building custom UI, check `@/components/ui`:
- `Button` - All clickable actions
- `Badge` - Status indicators
- `Banner` - Notifications and alerts
- `FeedbackState` - Empty/loading/error states
- `Modal` - Dialogs and confirmations
- `Illustrations` - Visual interest in empty states

### Card Pattern

```
┌─────────────────────────────┐
│  [Icon] Title        Action │  <- Header with optional action
├─────────────────────────────┤
│                             │
│  Content Area               │  <- Main content
│                             │
├─────────────────────────────┤
│  Footer / Actions           │  <- Optional footer
└─────────────────────────────┘
```

- Rounded corners: `rounded-lg` (12px)
- Shadow: `shadow-sm` for elevation
- Border: `border border-border` for definition
- Background: `bg-card` (white in light mode)

### Form Pattern

1. **Label above input** (not floating)
2. **Helper text below** using `HelperText` component
3. **Required indicator** with asterisk
4. **Error states** with red border and error message
5. **Logical grouping** with section headings

### Table Pattern

1. **Header row** with muted background
2. **Zebra striping** optional for long lists
3. **Inline actions** on hover or always visible
4. **Status badges** for state columns
5. **Pagination** at bottom

---

## 6. Mobile-First Responsive Design

### Breakpoints

| Breakpoint | Width | Target |
|------------|-------|--------|
| Default | < 640px | Mobile phones |
| `sm:` | ≥ 640px | Large phones, small tablets |
| `md:` | ≥ 768px | Tablets |
| `lg:` | ≥ 1024px | Laptops |
| `xl:` | ≥ 1280px | Desktops |

### Mobile Patterns

1. **Sticky Bottom CTAs**: Primary actions fixed at bottom
2. **Full-Width Buttons**: `w-full` on mobile
3. **Touch Targets**: Minimum 44px height for tappable elements
4. **Bottom Navigation**: For app-like experiences
5. **Collapsible Sections**: Accordion for dense content

### Responsive Patterns

```tsx
// Stack on mobile, side-by-side on desktop
<div className="flex flex-col md:flex-row gap-4">

// Full width on mobile, constrained on desktop  
<div className="w-full max-w-md mx-auto">

// Hide on mobile, show on desktop
<div className="hidden md:block">

// Different padding per breakpoint
<div className="p-4 md:p-6 lg:p-8">
```

---

## 7. Interaction & Feedback

### States

Every interactive element needs clear states:

1. **Default**: Resting state
2. **Hover**: Visual feedback on mouse over
3. **Focus**: Visible focus ring for accessibility
4. **Active/Pressed**: Feedback during click
5. **Disabled**: Reduced opacity, no pointer events
6. **Loading**: Spinner or skeleton

### Cursor Rules

**All clickable elements MUST have `cursor-pointer`.**

```tsx
// Good - explicit cursor for interactive elements
<div onClick={handleClick} className="cursor-pointer">
<Badge onClick={handleFilter} className="cursor-pointer">

// Bad - missing cursor indicator
<div onClick={handleClick}>  // User doesn't know it's clickable
```

This includes:
- Buttons (already have it via component)
- Clickable badges/chips used as filters
- Clickable cards or rows
- Custom interactive elements
- Tab/toggle switches

### Micro-interactions

1. **Button Press**: Subtle scale or color shift
2. **Page Transitions**: Fade-in animation (`animate-fade-in`)
3. **Loading States**: Skeletons over spinners for content
4. **Toast Notifications**: Slide in from top-right
5. **Form Validation**: Inline feedback as user types

### Accessibility

1. **Focus Visible**: `focus-visible:ring-2 focus-visible:ring-ring`
2. **ARIA Labels**: All icon-only buttons need `aria-label`
3. **Semantic HTML**: Use `<button>`, `<a>`, `<nav>`, etc. appropriately
4. **Keyboard Navigation**: All interactions must be keyboard accessible
5. **Color Contrast**: WCAG AA minimum (4.5:1 for text)

---

## 8. Empty States & Edge Cases

### Empty State Pattern

1. **Illustration**: Use `Illustrations` component
2. **Headline**: Clear, friendly message
3. **Description**: Brief explanation
4. **Action**: Primary CTA to resolve the state

### Loading States

1. **Skeleton Loaders**: For known content shapes
2. **Spinner**: For unknown/variable content
3. **Progress Bar**: For determinate operations
4. **Optimistic UI**: Update immediately, revert on error

### Error States

1. **Inline Errors**: Next to the problematic field
2. **Banner Errors**: For page-level issues
3. **Friendly Copy**: Explain what went wrong and how to fix
4. **Recovery Actions**: Provide clear next steps

