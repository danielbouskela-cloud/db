# Milestone B: Users - Task Backlog

Generated: 2025-12-01
Total Tasks: 6

---

## Summary

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 1 | Create user_profiles migration with roles | pending | Milestone A |
| 2 | Create User Server Actions (with audit logging) | pending | 1 |
| 3 | Create Users List Component | pending | 2 |
| 4 | Create User Form Modal | pending | 2 |
| 5 | Create Users Page Route | pending | 3, 4 |
| 6 | Add Admin-Only Protection | pending | 5 |

---

## Task Details

### Task 1: Create user_profiles Migration with Roles

**Status:** pending
**Depends On:** none

#### Definition of Done
Migration creates `user_profiles` table with:
- `id` (UUID, FK to auth.users)
- `display_name` (TEXT)
- `role` (user_role enum: 'admin' | 'analyst')
- `avatar_url` (TEXT, nullable)
- `is_active` (BOOLEAN, default true)
- `created_at`, `updated_at` timestamps
- RLS policies for self-read and admin-read-all
- Trigger for auto-creation on signup

#### Implementation Guide

```sql
-- Create role enum
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin', 'analyst');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create table
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'analyst',
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Users can view own profile
CREATE POLICY "Users can view own profile"
  ON public.user_profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update own profile (not role)
CREATE POLICY "Users can update own profile"
  ON public.user_profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
  ON public.user_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can update all profiles
CREATE POLICY "Admins can update all profiles"
  ON public.user_profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can insert profiles (create users)
CREATE POLICY "Admins can insert profiles"
  ON public.user_profiles FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

#### Files
- `supabase/migrations/[timestamp]_create_user_profiles.sql`

#### Notes
⚠️ After creating migration, run `npm run db:reset` and `npm run types`

---

### Task 2: Create User Server Actions

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
Server Actions in `src/actions/users.ts`:
- `getUsers()` - List all users (admin only)
- `getUserById(id)` - Get single user
- `createUser(data)` - Create user with Supabase Auth + profile
- `updateUser(id, data)` - Update user profile
- `deactivateUser(id)` - Set is_active = false

#### Implementation Guide

```typescript
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

type Result<T> = { success: true; data: T } | { success: false; error: string };

export async function getUsers(): Promise<Result<UserProfile[]>> {
  const supabase = await createClient();
  
  // Check if current user is admin
  const { data: currentUser } = await supabase
    .from('user_profiles')
    .select('role')
    .eq('id', (await supabase.auth.getUser()).data.user?.id)
    .single();
    
  if (currentUser?.role !== 'admin') {
    return { success: false, error: 'Unauthorized' };
  }
  
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (error) return { success: false, error: error.message };
  return { success: true, data };
}

export async function createUser(formData: {
  email: string;
  displayName: string;
  role: 'admin' | 'analyst';
}): Promise<Result<{ id: string }>> {
  // Admin check, create auth user, create profile
  // Use supabase.auth.admin.createUser() with service role
}
```

#### Files
- `src/actions/users.ts`

#### Notes
⚠️ Creating users requires service role key for admin API

---

### Task 3: Create Users List Component

**Status:** pending
**Depends On:** Task 2

#### Definition of Done
Client component that displays users in a table with:
- Avatar with initials
- Name and email
- Role badge (magic for admin, info for analyst)
- Status badge (active/inactive)
- Action menu (edit, deactivate)
- Empty state when no users
- Loading skeleton

#### Implementation Guide

```tsx
'use client';

import { Badge } from '@/components/ui/badge';
import { IconButton } from '@/components/ui/icon-button';
import { DropdownMenu, ... } from '@/components/ui/dropdown-menu';

interface UsersListProps {
  users: UserProfile[];
  onEdit: (user: UserProfile) => void;
  onDeactivate: (user: UserProfile) => void;
}

export function UsersList({ users, onEdit, onDeactivate }: UsersListProps) {
  if (users.length === 0) {
    return <EmptyState />;
  }
  
  return (
    <div className="rounded-lg border border-border bg-card">
      <table className="w-full">
        <thead>...</thead>
        <tbody>
          {users.map(user => (
            <UserRow key={user.id} user={user} ... />
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

#### Files
- `src/components/features/users/users-list.tsx`
- `src/components/features/users/index.ts` (barrel export)

---

### Task 4: Create User Form Modal

**Status:** pending
**Depends On:** Task 2

#### Definition of Done
Modal component for create/edit user with:
- Name field (required)
- Email field (required, validated)
- Role dropdown (admin/analyst)
- Cancel and Submit buttons
- Loading state on submit
- Error display on failure
- Success closes modal and refreshes list

#### Implementation Guide

```tsx
'use client';

import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { createUser, updateUser } from '@/actions/users';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: UserProfile; // If editing
}

export function UserFormModal({ isOpen, onClose, user }: UserFormModalProps) {
  const [isPending, startTransition] = useTransition();
  
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = user 
        ? await updateUser(user.id, formData)
        : await createUser(formData);
      if (result.success) {
        onClose();
      } else {
        setError(result.error);
      }
    });
  }
  
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {/* Form fields */}
      </form>
    </Modal>
  );
}
```

#### Files
- `src/components/features/users/user-form-modal.tsx`

---

### Task 5: Create Users Page Route

**Status:** pending
**Depends On:** Tasks 3, 4

#### Definition of Done
Page at `/usuarios` that:
- Fetches users on server side
- Renders header with title and "Novo usuário" button
- Renders UsersList component
- Handles create/edit modals
- Shows admin-only notice banner

#### Implementation Guide

```tsx
// src/app/(protected)/usuarios/page.tsx
import { getUsers } from '@/actions/users';
import { UsersPageClient } from './page-client';

export const metadata = {
  title: 'Usuários | OMS',
  description: 'Gerenciamento de usuários do sistema',
};

export default async function UsersPage() {
  const result = await getUsers();
  
  if (!result.success) {
    return <AccessDenied />;
  }
  
  return <UsersPageClient initialUsers={result.data} />;
}
```

#### Files
- `src/app/(protected)/usuarios/page.tsx`
- `src/app/(protected)/usuarios/page-client.tsx`

---

### Task 6: Add Admin-Only Protection

**Status:** pending
**Depends On:** Task 5

#### Definition of Done
- Non-admin users see "Acesso negado" message
- Redirect or error component displayed
- No admin-only data leaked to non-admins

#### Implementation Guide

```tsx
// In page.tsx
import { requireAdmin } from '@/lib/auth-utils';

export default async function UsersPage() {
  const adminCheck = await requireAdmin();
  if (!adminCheck.success) {
    return (
      <FeedbackState
        variant="error"
        title="Acesso negado"
        description="Esta página é visível apenas para administradores."
      />
    );
  }
  // ... rest of page
}
```

#### Files
- `src/lib/auth-utils.ts` (add requireAdmin helper)
- `src/app/(protected)/usuarios/page.tsx`

---

## Test Checklist

- [ ] Migration runs without errors
- [ ] Types generated correctly
- [ ] Admin can list all users
- [ ] Non-admin cannot access /usuarios
- [ ] Create user form validates input
- [ ] New user appears in list after creation
- [ ] Edit user updates data correctly
- [ ] Deactivate user hides from active list

