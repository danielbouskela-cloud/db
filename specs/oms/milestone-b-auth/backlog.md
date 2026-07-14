# Milestone B: Auth - Task Backlog

Generated: 2025-12-01
Total Tasks: 8

---

## Summary

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 1 | Copy and adapt auth template files | pending | Milestone A |
| 2 | Create Auth Form Component | pending | 1 |
| 3 | Create Login Page | pending | 2 |
| 4 | Create Protected Layout | pending | 1 |
| 5 | Create User Menu Component | pending | 1 |
| 6 | Create Sidebar Navigation | pending | 4 |
| 7 | Configure Route Protection Middleware | pending | 1 |
| 8 | Create Seed File with Admin User | pending | 1 |

---

## Task Details

### Task 1: Copy and Adapt Auth Template Files

**Status:** pending
**Depends On:** Milestone A

#### Definition of Done
```bash
cp templates/auth/actions/auth.ts src/actions/auth.ts
cp templates/auth/lib/auth-utils.ts src/lib/auth-utils.ts
cp templates/auth/lib/middleware-auth.ts src/lib/supabase/middleware-auth.ts
```

Adapt files to include role checking and OMS-specific logic.

#### Files
- `src/actions/auth.ts`
- `src/lib/auth-utils.ts`
- `src/lib/supabase/middleware-auth.ts`

---

### Task 2: Create Auth Form Component

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
Login form with email, password, submit, and error handling.

#### Files
- `src/components/features/auth/auth-form.tsx`

---

### Task 3: Create Login Page

**Status:** pending
**Depends On:** Task 2

#### Definition of Done
Route `/login` with OMS branding and auth form.

#### Files
- `src/app/(auth)/login/page.tsx`
- `src/app/(auth)/layout.tsx` (centered layout)

---

### Task 4: Create Protected Layout

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
Layout for authenticated routes with sidebar and header.

#### Files
- `src/app/(protected)/layout.tsx`

---

### Task 5: Create User Menu Component

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
Avatar dropdown with user info and sign out.

#### Files
- `src/components/features/auth/user-menu.tsx`

---

### Task 6: Create Sidebar Navigation

**Status:** pending
**Depends On:** Task 4

#### Definition of Done
Navigation sidebar with links to all OMS sections.

#### Files
- `src/components/features/layout/sidebar.tsx`

---

### Task 7: Configure Route Protection Middleware

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
Update middleware.ts to use protectRoutes function.

#### Files
- `src/middleware.ts`
- `src/lib/supabase/middleware-auth.ts`

---

### Task 8: Create Seed File with Admin User

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
Seed creates admin@oms.com with password 123456.

#### Files
- `supabase/seed.sql`

#### SQL
```sql
-- Create admin user for testing
DO $$
DECLARE
  admin_id UUID;
BEGIN
  -- Create auth user
  INSERT INTO auth.users (
    id, email, encrypted_password, email_confirmed_at, 
    raw_user_meta_data, created_at, updated_at
  ) VALUES (
    gen_random_uuid(),
    'admin@oms.com',
    crypt('123456', gen_salt('bf')),
    NOW(),
    '{"display_name": "Admin Master"}'::jsonb,
    NOW(), NOW()
  ) RETURNING id INTO admin_id;
  
  -- Create admin profile
  INSERT INTO public.user_profiles (id, display_name, role)
  VALUES (admin_id, 'Admin Master', 'admin');
END $$;
```

---

## Test Checklist

- [ ] Can log in with admin@oms.com / 123456
- [ ] Invalid password shows error
- [ ] Logged in redirects to /pedidos
- [ ] /login redirects logged-in users to /pedidos
- [ ] Sign out clears session
- [ ] Protected routes redirect to /login when not authenticated
- [ ] User menu shows name and role
- [ ] Sidebar shows all navigation items

