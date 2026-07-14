# Auth Template

This is an **opt-in** authentication template for Supabase. It provides the bare minimum infrastructure for user authentication that you can customize to your needs.

## What's Included

| File | Purpose | Copy To |
|------|---------|---------|
| `migrations/00000000000000_create_user_profiles.sql` | User profiles table with RLS | `supabase/migrations/` |
| `actions/auth.ts` | Server Actions for auth operations | `src/actions/auth.ts` |
| `lib/auth-utils.ts` | Server Component helpers | `src/lib/auth-utils.ts` |
| `lib/middleware-auth.ts` | Route protection middleware | `src/lib/supabase/middleware-auth.ts` |
| `components/auth-form.tsx` | Login/Signup form component | `src/components/features/auth/` |
| `components/user-menu.tsx` | User avatar and sign out | `src/components/features/auth/` |
| `pages/login/page.tsx` | Login page example | `src/app/(auth)/login/page.tsx` |
| `pages/signup/page.tsx` | Signup page example | `src/app/(auth)/signup/page.tsx` |
| `pages/dashboard/page.tsx` | Protected page example | `src/app/(protected)/dashboard/page.tsx` |

## Quick Start

### 1. Install the Database Migration

```bash
# Copy and rename with current timestamp
cp templates/auth/migrations/00000000000000_create_user_profiles.sql \
   supabase/migrations/$(date +%Y%m%d%H%M%S)_create_user_profiles.sql

# Apply the migration (resets local DB with all migrations + seed)
npm run db:reset

# Regenerate types
npm run types
```

> **Note for agents:** During `/build-execute`, always run `npm run db:reset` immediately after creating migrations. Never tell users to run migrations manually.

### 1b. Copy the Seed File (for local/preview testing)

```bash
# Copy the seed file (creates admin user: admin@cayena.com / 123456)
cp templates/auth/seed.sql supabase/seed.sql

# Re-run db:reset to apply seed
npm run db:reset
```

> **⚠️ Seeds run in local/preview only, NEVER in production.**

### 2. Copy the Auth Actions

```bash
cp templates/auth/actions/auth.ts src/actions/auth.ts
```

### 3. Copy the Utilities

```bash
cp templates/auth/lib/auth-utils.ts src/lib/auth-utils.ts
cp templates/auth/lib/middleware-auth.ts src/lib/supabase/middleware-auth.ts
```

### 4. Copy the Components

```bash
mkdir -p src/components/features/auth
cp templates/auth/components/auth-form.tsx src/components/features/auth/
cp templates/auth/components/user-menu.tsx src/components/features/auth/
```

### 5. Create Auth Pages

```bash
# Create route groups
mkdir -p "src/app/(auth)/login"
mkdir -p "src/app/(auth)/signup"
mkdir -p "src/app/(protected)/dashboard"

# Copy pages
cp templates/auth/pages/login/page.tsx "src/app/(auth)/login/"
cp templates/auth/pages/signup/page.tsx "src/app/(auth)/signup/"
cp templates/auth/pages/dashboard/page.tsx "src/app/(protected)/dashboard/"
```

### 6. Update Middleware (Optional)

If you want automatic route protection, update your `middleware.ts`:

```ts
import { updateSession } from '@/lib/supabase/middleware';
import { protectRoutes } from '@/lib/supabase/middleware-auth';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const response = await updateSession(request);
  return await protectRoutes(request, response);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
```

## Customization

### Adding Fields to User Profile

1. Create a new migration adding columns to `user_profiles`
2. Update the types in `auth.ts` and `auth-utils.ts`
3. Update the `handle_new_user()` function if needed

### Role-Based Access Control (RBAC)

The migration includes commented-out code for adding roles. Uncomment and customize:

```sql
-- Add role column
ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS role user_role NOT NULL DEFAULT 'user';
```

### OAuth Providers

Supabase supports OAuth out of the box. To add social login:

1. Configure providers in Supabase Dashboard → Authentication → Providers
2. Add sign-in buttons using `supabase.auth.signInWithOAuth()`

Example:

```tsx
const handleGoogleSignIn = async () => {
  const supabase = createClient();
  await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  });
};
```

### Protected Routes Configuration

Edit `lib/middleware-auth.ts` to customize which routes are protected:

```ts
export const PROTECTED_ROUTES = [
  '/dashboard',
  '/settings',
  '/orders',     // Add your protected routes
];

export const PUBLIC_ONLY_ROUTES = [
  '/login',
  '/signup',
];
```

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      User Browser                            │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  middleware.ts                                               │
│  ├── updateSession() - Refreshes auth cookies               │
│  └── protectRoutes() - Redirects unauthorized users         │
└─────────────────────────────────────────────────────────────┘
                              │
          ┌───────────────────┴───────────────────┐
          ▼                                       ▼
┌───────────────────────┐           ┌───────────────────────┐
│  Server Components     │           │  Client Components     │
│  ├── requireAuth()    │           │  ├── AuthForm         │
│  └── getOptionalUser()│           │  └── UserMenu         │
└───────────────────────┘           └───────────────────────┘
          │                                       │
          └───────────────────┬───────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  Server Actions (auth.ts)                                    │
│  ├── signUp()      - Create account                         │
│  ├── signIn()      - Sign in with email/password            │
│  ├── signOut()     - Sign out                               │
│  ├── getCurrentUser() - Get authenticated user              │
│  └── updateProfile()  - Update user profile                 │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  Supabase                                                    │
│  ├── auth.users (built-in)                                  │
│  └── public.user_profiles (extended data)                   │
└─────────────────────────────────────────────────────────────┘
```

## Security Notes

- All passwords are hashed by Supabase (never stored in plain text)
- Row Level Security (RLS) ensures users can only access their own data
- Session tokens are stored in HTTP-only cookies
- The service role key is NEVER exposed to the client

## Troubleshooting

### "User not found" after signup

Make sure the `handle_new_user()` trigger is active. Check in Supabase Dashboard → Database → Triggers.

### Cookies not being set

Ensure your `middleware.ts` runs on all routes. Check the `matcher` config.

### RLS policy errors

Run `npm run types` to regenerate types after migration changes.

### Login fails with correct credentials (seeded users)

**Problem:** You seeded a user directly into `auth.users` but login doesn't work.

**Cause:** Wrong password hashing method.

**Solution:** Always use `crypt('password', gen_salt('bf'))` for the `encrypted_password` field:

```sql
-- ✅ CORRECT
encrypted_password := crypt('123456', gen_salt('bf'));

-- ❌ WRONG - these will NOT work
encrypted_password := '123456';
encrypted_password := md5('123456');
```

### Trigger function fails to insert user_profiles

**Problem:** The `handle_new_user()` trigger doesn't create profile rows.

**Cause:** Using `SECURITY DEFINER SET search_path = 'public'` can cause RLS issues.

**Solution:** Remove `SECURITY DEFINER` from the function:

```sql
-- ✅ CORRECT
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
  RETURN NEW;
END;
$$;

-- ❌ WRONG - causes RLS issues
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = 'public'  -- DON'T DO THIS
AS $$
...
```

