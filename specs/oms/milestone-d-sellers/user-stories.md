# Milestone D: Sellers - User Stories

Generated: 2025-12-01
Mockup: src/app/mockups/oms/vendedores/page.tsx

---

## Feature-Level Story

### Feature: Seller Management

As an **OMS operator**,
When I access the Sellers page,
I expect to manage the marketplace vendors who supply products.

#### Acceptance Criteria
- [ ] List all sellers with name, CNPJ, email, phone
- [ ] Search sellers by name or CNPJ
- [ ] Create new seller with form validation
- [ ] Edit existing seller information
- [ ] Delete seller with confirmation
- [ ] CNPJ must be unique and validated

---

## Task-Level Stories

### Task 1: Create sellers Table Migration

**Status:** pending
**Depends On:** Milestone B

#### Definition of Done
Migration creates `sellers` table with proper columns, RLS, and indexes.

### Task 2: Create Seller Server Actions

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
Server Actions: getSellers, getSellerById, createSeller, updateSeller, deleteSeller

### Task 3: Create Sellers List Component

**Status:** pending
**Depends On:** Task 2

#### Definition of Done
Table component with seller data, search, and action menu.

### Task 4: Create Seller Form Modal

**Status:** pending
**Depends On:** Task 2

#### Definition of Done
Modal for create/edit with name, CNPJ, email, phone fields.

### Task 5: Create Sellers Page Route

**Status:** pending
**Depends On:** Tasks 3, 4

#### Definition of Done
Route `/vendedores` with full CRUD functionality.

### Task 6: Add Seller Seed Data

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
Seed 2-3 example sellers for testing.

### Task 7: Add E2E Tests for Sellers

**Status:** pending
**Depends On:** Task 5

#### Definition of Done
Playwright tests for list, create, edit, delete flows.

