# Milestone A: Users - User Stories

Generated: 2025-12-01
Mockup: src/app/mockups/oms/usuarios/page.tsx

---

## Feature-Level Story

### Feature: User Management

As an **admin user**,
When I access the Users page,
I expect to manage system operators (admins and analysts) who can access the OMS.

#### Acceptance Criteria
- [ ] Only admins can access the Users page
- [ ] List shows all users with name, email, and role
- [ ] Can create new users with admin or analyst role
- [ ] Can edit existing user information
- [ ] Can deactivate users (soft delete)
- [ ] New users receive temporary password via email simulation

---

## Task-Level Stories

### Task 1: Create user_profiles Migration with Roles

**Status:** pending
**Depends On:** none

#### Definition of Done
Migration file exists at `supabase/migrations/[timestamp]_create_user_profiles.sql` and creates the `user_profiles` table with role support.

#### User Story
"When I run the migration, the user_profiles table is created with role column (admin/analyst)."

#### Implementation Guide
- **Files:** `supabase/migrations/YYYYMMDDHHMMSS_create_user_profiles.sql`
- **Pattern:** Based on `templates/auth/migrations/00000000000000_create_user_profiles.sql`
- **Rules:** Must include role enum, RLS policies, indexes

---

### Task 2: Create User Server Actions

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
Server Actions exist for getUsers, createUser, updateUser, deactivateUser in `src/actions/users.ts`.

#### User Story
"When I call user actions, they properly fetch, create, update, and deactivate users with role validation."

#### Implementation Guide
- **Files:** `src/actions/users.ts`
- **Pattern:** Result pattern with success/error returns
- **Rules:** Only admins can perform these operations (check role in action)

---

### Task 3: Create Users List Component

**Status:** pending
**Depends On:** Task 2

#### Definition of Done
`UsersList` component renders a table of users with avatar, name, email, role badge, and action menu.

#### User Story
"When I view the users list, I see all users in a clear table with their roles highlighted."

#### Implementation Guide
- **Files:** `src/components/features/users/users-list.tsx`
- **Pattern:** Copy table structure from mockup
- **Rules:** Use Badge for role (magic for admin, info for analyst)

---

### Task 4: Create User Form Modal

**Status:** pending
**Depends On:** Task 2

#### Definition of Done
`UserFormModal` component allows creating and editing users with name, email, and role fields.

#### User Story
"When I open the user form, I can fill in details and submit to create or edit a user."

#### Implementation Guide
- **Files:** `src/components/features/users/user-form-modal.tsx`
- **Pattern:** Copy modal structure from mockup `UserFormModal`
- **Rules:** Validate email format, require all fields

---

### Task 5: Create Users Page Route

**Status:** pending
**Depends On:** Tasks 3, 4

#### Definition of Done
Route at `/usuarios` renders the full users management page with list, create button, and modals.

#### User Story
"When I navigate to /usuarios, I see the complete user management interface."

#### Implementation Guide
- **Files:** `src/app/(protected)/usuarios/page.tsx`
- **Pattern:** Server Component that fetches users, client component for interactivity
- **Rules:** Page must be protected (admin only)

---

### Task 6: Add Admin-Only Protection

**Status:** pending
**Depends On:** Task 5

#### Definition of Done
Non-admin users are redirected away from the /usuarios page with appropriate message.

#### User Story
"When a non-admin tries to access /usuarios, they see an access denied message or redirect."

#### Implementation Guide
- **Files:** `src/app/(protected)/usuarios/page.tsx`, `src/lib/auth-utils.ts`
- **Pattern:** Check role in Server Component, redirect or show error
- **Rules:** Never show admin-only UI to non-admins

---

## Requirements Traceability

| Req ID | Description | Task(s) |
|--------|-------------|---------|
| E1 | CRUD for users (admin only) | T1, T2, T3, T4, T5 |
| E2 | Role-based access (admin/analyst) | T1, T6 |
| I1 | User list table | T3 |
| I2 | Create user form | T4 |
| I3 | Edit user form | T4 |
| I4 | Empty state | T3 |
| I5 | Loading states | T3, T5 |
| I6 | Error handling | T2, T4 |

