# Asset Index

This file indexes the design reference screenshots for agent lookup. When building a mockup, read this index first to find relevant screenshots, then load only those that match your feature type.

## Quick Reference by Feature Type

| Feature Type | Relevant Files |
|--------------|----------------|
| E-commerce / Catalog | `83BF0FDD-...png`, `457573A2-...png` |
| Cart / Checkout | `B8FBA937-...png`, `88C2B68C-...png`, `C9C5B740-...PNG` |
| Payment | `C9C5B740-...PNG`, `88C2B68C-...png` |
| Account / Profile | `1C0F2621-...png`, `10.43.43.png` |
| Empty States | `014B8BEF-...PNG` |
| Data Tables / Lists | `10.59.03.png`, `10.59.58.png` |
| Dashboard / KPIs | `10.01.09.png` |
| CRM / Customer Detail | `10.49.30.png`, `10.37.00.png` |
| Landing Page | `10.37.23.png`, `10.43.26.png`, `10.48.04.png` |
| Auth / Login | `09.51.41.png` |
| Forms | `10.48.04.png`, `10.37.23.png` |

---

## Detailed Index

### Mobile App Screenshots

| File | Platform | Feature | Content Description | Key Patterns |
|------|----------|---------|---------------------|--------------|
| `83BF0FDD-FC50-4461-B45F-B78FEE826923.png` | Mobile | E-commerce Home | Product carousel, category chips (Hortifruti, Frigorífico, Mercearia, Bebidas), search bar, product cards with pricing, discount badges (-8%, -6%), "Black Friday" promotional tags | Category horizontal scroll, product grid, discount badge pattern |
| `457573A2-964B-4341-BDAA-067BC9612181.png` | Mobile | Product Detail | Product image with heart/favorite icon, supplier price comparison list, "a partir de" pricing, minimum order badges, add-to-cart (+) buttons | Price comparison layout, supplier cards, progressive disclosure |
| `B8FBA937-0FC3-41C4-B50C-3A9196D8A94E.png` | Mobile | Cart | Cart summary with item count, optimized cart suggestion banner, order items grouped by supplier (Fenix), quantity stepper (+/-), minimum order progress bar (green), coupon input, sticky bottom CTA | Progress indicator, grouped items, promotional banner |
| `88C2B68C-21D7-4811-8F63-8DC422C4C9E0.png` | Mobile | Order Confirmation | Delivery address with location icon, observations textarea, delivery info card (supplier, date, payment method), warning banner (yellow/amber), sticky bottom total + CTA | Confirmation summary, warning callout, delivery timeline |
| `C9C5B740-B94A-4245-84D9-6308325B44E5.PNG` | Mobile | Payment Selection | Payment method radio selection (PIX, Credit Card), expandable sections, "Adicionar novo cartão" link, sticky bottom total | Radio list pattern, payment icons |
| `1C0F2621-F656-4A90-9966-4566CFF195AE.png` | Mobile | Account/Profile | User greeting with emoji ("Olá, Yan 👋"), company name, amber validation banner ("Complete seu cadastro"), menu list with icons and chevrons, toggle switch for biometrics, footer links (Terms, Privacy) | Settings list, validation banner, menu navigation |
| `014B8BEF-ABEF-4A74-AFA8-56BE6C4847A1.PNG` | Mobile | Empty State | Tab navigation (Pendentes/Concluídos), centered illustration (document with checkmark), friendly message, no-action-needed state | Empty state pattern, tab switching |
| `Screenshot 2025-11-28 at 10.43.43.png` | Mobile | Selection/Picker | Back navigation, centered title, establishment list with radio buttons, company info with CNPJ, delivery address display, sticky bottom "Adicionar" CTA | Selection list, radio pattern, address cards |

### Desktop App Screenshots

| File | Platform | Feature | Content Description | Key Patterns |
|------|----------|---------|---------------------|--------------|
| `Screenshot 2025-11-28 at 10.59.03.png` | Desktop | Back-office List | Left sidebar navigation, tab navigation (Propostas/Vendas/Pedidos), data table with columns (Cotação, Data, GMV, Fornecedor, Cliente), avatar pairs for responsáveis, colored status badges (Em aprovação - yellow, Aprovada - green, Cancelada - red), action buttons, pagination | Data table, status badges, tab navigation, sidebar |
| `Screenshot 2025-11-28 at 10.59.58.png` | Desktop | Order Detail | Breadcrumb navigation, product list with images, quantity/cost/price columns, financial summary sidebar (GMV, Receita, Impostos, Margem with % badges), logistics form with dropdowns, involved parties section | Detail page layout, financial summary, form sections |
| `Screenshot 2025-11-28 at 10.49.30.png` | Desktop | CRM Customer | Back arrow + title, tab navigation (Dados gerais/Fornecedores/Documentos), two-column layout, contact info with icons, credit limit progress bar (blue/green), activity tabs (Comentários/Histórico), comment input | Customer detail, credit visualization, activity feed |
| `Screenshot 2025-11-28 at 10.37.00.png` | Desktop | Delivery Detail | Header with badges (Cayena Bank, Pedido confirmado), sidebar with delivery data, payment tracking table, invoice table (Nota fiscal), receivables section with dropdown, activity tabs | Transaction detail, payment tracking, document management |
| `Screenshot 2025-11-28 at 10.01.09.png` | Desktop | Dashboard | Sidebar navigation, filter bar (Status, Nota Fiscal, Transportadora, Date range), KPI cards (Total de Solicitações, Em Andamento, Entregas Concluídas), stat cards with colored numbers, bar chart, top list | Dashboard layout, KPI cards, filters, charts |
| `Screenshot 2025-11-28 at 09.51.41.png` | Desktop | Login/Auth | Centered card layout, logo, welcome message, form inputs (Email, Senha), error banner (red/coral), primary CTA button | Auth form, error state, minimal centered layout |

### Landing Page Screenshots

| File | Platform | Feature | Content Description | Key Patterns |
|------|----------|---------|---------------------|--------------|
| `Screenshot 2025-11-28 at 10.37.23.png` | Desktop | Landing Hero | Logo header, hero headline with highlighted text (cyan underline), product promo card with image, price display (R$ X,XX in red/coral), price tier progress (green dots), waitlist form with alert icon | Hero section, promotional card, tiered pricing, waitlist |
| `Screenshot 2025-11-28 at 10.43.26.png` | Desktop | Landing Features | Section headline, 4-column feature cards with icons, "Como funciona" steps, benefit cards with blue gradient backgrounds, "Em breve" badge | Feature grid, how-it-works, benefit cards |
| `Screenshot 2025-11-28 at 10.48.04.png` | Desktop | Checkout Form | Two-column layout (form + summary), form fields (Nome, Email, Telefone, CNPJ), file upload area (dashed border), checkbox with legal text, FAQ accordion, order summary with product image | Checkout form, file upload, FAQ accordion, order summary |

---

## Design Tokens Observed

### Colors (from screenshots)
- **Primary CTA**: Dark navy (`#17274f` - matches `btn-primary-bg`)
- **Secondary CTA**: Blue text on white (`#2563eb` - matches `btn-secondary-text`)
- **Success/Positive**: Green badges, progress bars
- **Warning/Caution**: Yellow/amber banners, "Em aprovação" badges
- **Critical/Negative**: Red/coral prices, "Cancelada" badges
- **Links**: Blue text

### Typography
- **Headings**: Bold, dark text
- **Body**: Regular weight, slate gray
- **Prices**: Bold, often colored (blue for regular, red/coral for promotional)
- **Labels**: Smaller, muted gray

### Spacing
- **Cards**: Generous padding (16-24px)
- **List items**: Consistent vertical rhythm
- **Sections**: Clear separation with whitespace

### Components
- **Badges**: Rounded pills with strong/weak variants
- **Buttons**: Rounded corners (8px), full-width on mobile CTAs
- **Cards**: Soft shadows, rounded corners (12px)
- **Inputs**: Border-based, rounded corners
- **Progress bars**: Rounded, color-coded


