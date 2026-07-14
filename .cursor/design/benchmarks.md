# Design Benchmarks

This document lists industry-leading products to use as design references. When building new features, look up relevant competitors to understand best practices and innovative patterns.

## How to Use This Document

1. **Identify your feature type** (e.g., checkout flow, dashboard, data table)
2. **Find relevant benchmarks** in the tables below
3. **Visit their products** to observe patterns, interactions, and copy
4. **Adapt, don't copy** - Take inspiration but maintain our brand identity

---

## Consumer Food/Delivery Apps

Best for: E-commerce flows, cart/checkout, product catalogs, mobile-first design

| Company | Market | Strengths | What to Learn |
|---------|--------|-----------|---------------|
| **iFood** | Brazil | Market leader, mature UX, Brazilian patterns | Cart optimization, delivery scheduling, promo display |
| **Rappi** | LATAM | Super-app model, gamification | Multi-category navigation, rewards UI, dark mode |
| **DoorDash** | US/Global | Clean product pages, search UX | Product detail cards, dietary filters, tipping UI |
| **Uber Eats** | Global | Polished animations, real-time tracking | Order tracking, map integration, driver communication |
| **Deliveroo** | UK/EU | Premium feel, restaurant branding | Hero imagery, cuisine categories, scheduling |
| **Meituan** | China | Super-app, high density UI | Information density, quick actions, social proof |
| **Just Eat** | EU | Accessibility focus, localization | Multi-language, accessibility patterns |
| **Cornershop** | LATAM (Uber) | Grocery-specific UX | Substitution handling, weight-based items |
| **PedidosYa** | LATAM | Regional adaptation | Local payment methods, cash handling UI |

### Key Patterns from Consumer Apps

- **Product Cards**: Image, title, price, quick-add button
- **Cart Drawer**: Slide-in summary without leaving page
- **Sticky Bottom Bar**: Total + CTA always visible on mobile
- **Real-time Updates**: Order status with live tracking
- **Social Proof**: Ratings, reviews, "X people ordered"

---

## B2B Food Tech

Best for: Business ordering, invoicing, credit management, supplier relationships

| Company | Market | Strengths | What to Learn |
|---------|--------|-----------|---------------|
| **Choco** | EU/US | Modern B2B UX, messaging-first | Order management, supplier chat, inventory |
| **Rekki** | UK/EU | Clean, focused on ordering | Simplified B2B ordering, repeat orders |
| **BlueCart** | US | Comprehensive platform | Order history, multi-location, reporting |
| **Sysco Shop** | US | Enterprise scale | Bulk ordering, account management |
| **US Foods** | US | Mobile app for chefs | Product discovery, list management |
| **Suplery** | Global | Beauty B2B (similar patterns) | Catalog management, reordering flows |

### Key Patterns from B2B Apps

- **Reorder Functionality**: Quick repeat of previous orders
- **Multi-location**: Switch between delivery addresses
- **Credit/Payment Terms**: Display available credit, payment deadlines
- **Bulk Actions**: Select multiple items, apply discounts
- **Order History**: Searchable, filterable past orders

---

## Internal Tools & Back-office (Design Excellence)

Best for: Admin panels, dashboards, data management, internal workflows

| Company | Product | Strengths | What to Learn |
|---------|---------|-----------|---------------|
| **Linear** | linear.app | Best-in-class issue tracking UI | Keyboard shortcuts, command palette, fast interactions |
| **Notion** | notion.so | Flexible, clean, powerful | Block-based editing, inline commands, databases |
| **Asana** | asana.com | Workflow management | Timeline views, dependencies, custom fields |
| **Figma** | figma.com (app UI) | Design tool, collaborative | Real-time collaboration, contextual menus |
| **Vercel Dashboard** | vercel.com | Developer-focused | Deployment logs, environment variables, clean tables |
| **Stripe Dashboard** | dashboard.stripe.com | Financial data | Transaction tables, charts, filtering |
| **Retool** | retool.com | Internal tool builder | Form patterns, table patterns, CRUD operations |
| **Airtable** | airtable.com | Database UI | Flexible views, filtering, field types |

### Key Patterns from Internal Tools

- **Command Palette**: `Cmd+K` for quick actions
- **Keyboard Navigation**: Full app usable without mouse
- **Dense but Clear**: High information density with good hierarchy
- **Contextual Actions**: Right-click menus, inline editing
- **Filter/Search First**: Powerful search and filtering
- **Real-time Sync**: Collaborative, instant updates

---

## Brazilian Fintech (Payment Flows)

Best for: Payment selection, PIX flows, boleto management, credit features

| Company | Product | Strengths | What to Learn |
|---------|---------|-----------|---------------|
| **Nubank** | nubank.com.br | Purple, clean, friendly | Credit card UI, PIX flows, statement design |
| **Inter** | bancointer.com.br | Super-app, orange | Multi-product navigation, marketplace |
| **PicPay** | picpay.com | Social payments, green | QR code flows, social features |
| **Stone** | stone.com.br | B2B payments | Dashboard for merchants, settlement flows |
| **Pagar.me** | pagar.me | Developer-friendly | Transaction management, API documentation style |

### Key Patterns from Fintech

- **PIX Flows**: Copy/paste key, QR code display, confirmation
- **Boleto Management**: Due date visibility, payment status
- **Transaction Lists**: Amount, date, status, recipient
- **Security Feedback**: Confirmation steps, 2FA, biometrics
- **Credit Display**: Available limit, used amount, progress bar

---

## Landing Pages & Marketing

Best for: Product marketing, feature announcements, conversion optimization

| Company | Site | Strengths | What to Learn |
|---------|------|-----------|---------------|
| **Stripe** | stripe.com | Developer marketing | Technical features, beautiful gradients |
| **Linear** | linear.app | Product-led | Feature showcases, changelog |
| **Vercel** | vercel.com | Modern, animated | Hero sections, feature grids |
| **Notion** | notion.so | Use-case focused | Templates, social proof |
| **Figma** | figma.com | Community-driven | Gallery, user stories |
| **Raycast** | raycast.com | Keyboard-first product | Extension showcase, keyboard imagery |

### Key Patterns from Landing Pages

- **Hero Section**: Clear value prop, primary CTA, visual
- **Social Proof**: Logos, testimonials, case studies
- **Feature Grid**: Icons + headlines + descriptions
- **How It Works**: Numbered steps, illustrations
- **Pricing Tables**: Clear tiers, feature comparison
- **FAQ Accordion**: Common questions answered

---

## Benchmark Lookup Guide

When starting a new feature, use this quick reference:

| Building... | Look at... |
|-------------|------------|
| Product catalog | iFood, DoorDash, Rappi |
| Shopping cart | Uber Eats, Cornershop, BlueCart |
| Checkout flow | Nubank, Stripe, iFood |
| Payment selection | Nubank, PicPay, PIX standards |
| Order tracking | Uber Eats, DoorDash, Rappi |
| Data tables | Linear, Stripe Dashboard, Retool |
| Dashboard/KPIs | Vercel, Stripe, Metabase |
| Forms | Typeform, Linear, Stripe |
| Settings pages | Notion, Linear, GitHub |
| Empty states | Linear, Notion, Stripe |
| Error handling | Stripe, Vercel, Sentry |
| Onboarding | Notion, Figma, Loom |
| Search/filters | Algolia, Linear, Notion |
| User profile | Nubank, LinkedIn, Notion |
| Notifications | Slack, Linear, Notion |
| Landing page | Vercel, Stripe, Linear |

---

## Cultural Considerations (Brazil)

When designing for Brazilian users, keep in mind:

1. **PIX is King**: Always offer PIX as primary payment option
2. **Boleto Still Matters**: Many businesses prefer boleto for accounting
3. **WhatsApp Integration**: Support links are expected
4. **CNPJ/CPF Formatting**: Use proper masking (XX.XXX.XXX/XXXX-XX)
5. **Portuguese Copy**: Direct, friendly, avoid anglicisms when possible
6. **Trust Signals**: Certifications, security badges matter
7. **Installments**: "Parcelamento" is common for larger purchases


