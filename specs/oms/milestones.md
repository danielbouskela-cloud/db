# OMS System - Milestone Plan

## Overview

Sistema OMS (Order Management System) para marketplace com gestão de pedidos, clientes, vendedores, produtos e usuários.

## Milestones

```
Milestone A: Auth & Users ────────────────────┐
(Foundation - sem dependências)                │
                                               ▼
Milestone B: Clients ◄────────────────────────┤
(Independente, depende apenas de Auth)         │
                                               │
Milestone C: Sellers ◄────────────────────────┤
(Independente, depende apenas de Auth)         │
                                               ▼
Milestone D: Products ◄──────────────────────┬┘
(Depende de Sellers para FK)                  │
                                              ▼
Milestone E: Orders + Audit ◄─────────────────┘
(Depende de Clients, Sellers, Products, Users)
(Inclui Audit Trail)
```

## Summary

| Milestone | Tabelas | Dependências | Status |
|-----------|---------|--------------|--------|
| A - Auth & Users | `user_profiles` | - | 🔄 In Progress |
| B - Clients | `clients` | A | ⏳ Pending |
| C - Sellers | `sellers` | A | ⏳ Pending |
| D - Products | `products` | C | ⏳ Pending |
| E - Orders + Audit | `orders`, `order_items`, `order_status_history`, `audit_logs` | A, B, C, D | ⏳ Pending |

## Git Branch

```bash
# Single branch for entire OMS system
oms-v1-full-claude-opus4.5
```

