# Milestone C: Auth - User Stories

Generated: 2025-12-01
Reference: templates/auth/

---

## Feature-Level Story

### Feature: Authentication System

As a **system user**,
When I access the OMS,
I expect to securely log in with email/password and access only authorized areas based on my role.

#### Acceptance Criteria
- [ ] Users can log in with email and password
- [ ] Invalid credentials show clear error message
- [ ] Logged-in users are redirected to /pedidos (main page)
- [ ] Logged-out users are redirected to /login
- [ ] User menu shows name, role, and sign out option
- [ ] Sign out clears session and redirects to /login
- [ ] Protected routes require authentication
- [ ] Seed admin user works (admin@oms.com / 123456)

---

## Task-Level Stories

### Task 1: Copy and Adapt Auth Template Files

**Status:** pending
**Depends On:** Milestone A complete

#### Definition of Done
All auth template files copied and adapted:
- `src/actions/auth.ts` - Auth Server Actions
- `src/lib/auth-utils.ts` - Server helpers
- `src/lib/supabase/middleware-auth.ts` - Route protection

#### User Story
"When I copy the auth files, they integrate properly with the user_profiles table with roles."

---

### Task 2: Create Auth Form Component

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
`AuthForm` component handles email/password login with:
- Email input with validation
- Password input
- Submit button with loading state
- Error message display
- Link to forgot password (placeholder)

#### User Story
"When I view the login form, I see a clean interface to enter my credentials."

---

### Task 3: Create Login Page

**Status:** pending
**Depends On:** Task 2

#### Definition of Done
Route at `/login` displays the auth form with OMS branding.

#### User Story
"When I access /login, I see a branded login page with the OMS logo."

---

### Task 4: Create Protected Layout

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
Layout at `(protected)/layout.tsx` that:
- Wraps all authenticated routes
- Includes sidebar navigation
- Includes header with user menu
- Redirects to /login if not authenticated

#### User Story
"When I'm logged in, I see the full OMS interface with navigation sidebar."

---

### Task 5: Create User Menu Component

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
`UserMenu` component shows:
- User avatar with initials
- User name
- User role (Admin/Analyst badge)
- Sign out button

#### User Story
"When I click my avatar, I see my profile info and can sign out."

---

### Task 6: Create Sidebar Navigation

**Status:** pending
**Depends On:** Task 4

#### Definition of Done
Sidebar component with navigation links:
- Pedidos (orders)
- Clientes (clients)
- Vendedores (sellers)
- Produtos (products)
- Usuários (users - admin only)

#### User Story
"When I view the sidebar, I see all available sections and can navigate between them."

---

### Task 7: Configure Route Protection Middleware

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
Middleware protects routes:
- `/login` accessible without auth (redirects to /pedidos if logged in)
- `/(protected)/*` requires auth (redirects to /login if not)

#### User Story
"When I try to access a protected page without logging in, I'm redirected to login."

---

### Task 8: Create Seed File with Admin User

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
Seed file creates admin user:
- Email: admin@oms.com
- Password: 123456
- Role: admin
- Display name: Admin Master

#### User Story
"When I run db:reset, an admin user is created for testing."

---

## Requirements Traceability

| Req ID | Description | Task(s) |
|--------|-------------|---------|
| E1 | Login with email/password | T1, T2, T3 |
| E2 | Protected routes | T4, T7 |
| E3 | User menu with signout | T5 |
| E4 | Sidebar navigation | T6 |
| E5 | Seed admin user | T8 |
| I1 | Loading states | T2 |
| I2 | Error messages | T2 |
| I3 | Redirects | T3, T7 |

