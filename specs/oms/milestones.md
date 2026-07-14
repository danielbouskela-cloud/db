# OMS System - Milestone Plan

Sistema de Gerenciamento de Pedidos (Order Management System) para marketplace.

## Overview

| Aspecto | Detalhes |
|---------|----------|
| **Escopo** | 8 milestones, 8 tabelas principais |
| **Mockup** | `src/app/mockups/oms/` |
| **Branch** | `feature/oms-system` |
| **Auth** | Obrigatório (usando `templates/auth/`) |
| **Rotas** | Na raiz: `/pedidos`, `/clientes`, `/vendedores`, etc. |

---

## Route Structure (Updated)

| Entidade | Rota | Arquivo |
|----------|------|---------|
| Dashboard | `/` | `src/app/(protected)/page.tsx` |
| Pedidos | `/pedidos` | `src/app/(protected)/pedidos/page.tsx` |
| Pedido Detail | `/pedidos?order=xxx` | Modal com deep link |
| Clientes | `/clientes` | `src/app/(protected)/clientes/page.tsx` |
| Cliente Detail | `/clientes/[id]` | `src/app/(protected)/clientes/[id]/page.tsx` |
| Vendedores | `/vendedores` | `src/app/(protected)/vendedores/page.tsx` |
| Vendedor Detail | `/vendedores/[id]` | `src/app/(protected)/vendedores/[id]/page.tsx` |
| Produtos | `/produtos` | `src/app/(protected)/produtos/page.tsx` |
| Usuários | `/usuarios` | `src/app/(protected)/usuarios/page.tsx` |
| Auditoria | `/auditoria` | `src/app/(protected)/auditoria/page.tsx` |
| Login | `/login` | `src/app/(auth)/login/page.tsx` |

---

## Dependency Graph

```
                    ┌─────────────┐
                    │   Audit     │  (A) Independente
                    └─────────────┘
                           │
                    ┌─────────────┐
                    │   Users     │  (B) Depende de: A
                    └─────────────┘
                           │
                    ┌─────────────┐
                    │    Auth     │  (C) Depende de: A, B (usa templates/auth)
                    └─────────────┘
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
   │  Sellers    │  │  Clients    │  │  Products   │
   │    (D)      │  │    (E)      │  │    (F)      │
   └─────────────┘  └─────────────┘  └─────────────┘
          │                │                │
          └────────────────┼────────────────┘
                           ▼
                    ┌─────────────┐
                    │   Orders    │  (G) Depende de: D, E, F
                    └─────────────┘
                           │
                    ┌─────────────┐
                    │  Dashboard  │  (H) Depende de: Todos
                    └─────────────┘
```

---

## Milestone Summary

| Milestone | Tabelas | Rota | Testável após |
|-----------|---------|------|---------------|
| A: Audit | `audit_logs` | `/auditoria` | Imediato |
| B: Users | `oms_users` | `/usuarios` | A |
| C: Auth | `user_profiles` | `/login` | B |
| D: Sellers | `sellers` | `/vendedores` | C |
| E: Clients | `clients` | `/clientes` | C |
| F: Products | `products` | `/produtos` | D |
| G: Orders | `orders`, `order_items` | `/pedidos` | F |
| H: Dashboard | - | `/` | G |

---

## Git Strategy

```bash
# Uma branch única para todo o sistema
git checkout -b feature/oms-system

# Commits por milestone
git commit -m "feat(audit): add audit_logs table and page"
git commit -m "feat(users): add oms_users CRUD"
git commit -m "feat(auth): implement authentication"
# ... etc
```

---

## E2E Test Strategy

Cada milestone terá seu arquivo de teste em `tests/`:

| Milestone | Test File | Critical Paths |
|-----------|-----------|----------------|
| A | `tests/audit.spec.ts` | View logs, filter by entity |
| B | `tests/users.spec.ts` | Create user, toggle active, roles |
| C | `tests/auth.spec.ts` | Login, logout, protected routes |
| D | `tests/sellers.spec.ts` | CRUD vendedores |
| E | `tests/clients.spec.ts` | CRUD clientes |
| F | `tests/products.spec.ts` | CRUD produtos, filtros |
| G | `tests/orders.spec.ts` | Create order, status change, Kanban |
| H | `tests/dashboard.spec.ts` | KPIs, navigation |

---

## Success Criteria (All Milestones)

O sistema está completo quando:

1. ✅ Todas as 8 tabelas criadas com RLS
2. ✅ Autenticação funcionando (login/logout)
3. ✅ Sidebar navegável para todas as páginas
4. ✅ CRUD completo para todas as entidades
5. ✅ Audit trail registrando todas as alterações
6. ✅ Todos os E2E tests passando
7. ✅ Deep linking de pedidos funciona
8. ✅ Kanban com drag & drop funcional
