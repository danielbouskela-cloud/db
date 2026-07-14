# Build Execute

Execute o plano aprovado implementando cada tarefa no backlog. Fase crítica - siga os guardrails para construir a coisa certa da forma certa.

---

## ⚠️ Production Code Only / Apenas Código de Produção

**Every task produces production-ready code:**

- **NO mock data** - All data comes from/goes to Supabase
- **NO placeholder implementations** - Every Server Action actually works
- **NO skipped security** - RLS policies are required for all tables
- **NO untested code** - Every feature has corresponding E2E tests

The mockup was the design reference. Now we build the real system.

---

## ⛔ Mockup Files Are READ-ONLY / Arquivos de Mockup são SOMENTE LEITURA

**During the build phase, the agent MUST NOT modify any files in `src/app/mockups/`.**

| Action | Allowed? |
|--------|----------|
| **Read** mockup files for visual reference | ✅ Yes |
| **Compare** production code against mockup for consistency | ✅ Yes |
| **Copy patterns** from mockup to production code | ✅ Yes |
| **Edit** mockup files | ❌ **FORBIDDEN** |
| **Delete** mockup files | ❌ **FORBIDDEN** |
| **Add** new files to mockups folder | ❌ **FORBIDDEN** |

**Why this matters:**
- Mockups represent the **user-approved design** - they are the visual contract
- Production code goes in `src/app/(routes)/`, `src/components/features/`, etc.
- Mockups serve as the **benchmark** for visual consistency validation
- After `/build` completes, the user can compare production vs mockup

**The mockup is inspiration and benchmark, not the implementation target.**

---

## Inputs
- Plano aprovado em `specs/[feature-name]/`
- User stories em `specs/[feature-name]/user-stories.md`
- Task backlog em `specs/[feature-name]/backlog.md`

---

## Step 1: Criar ou Reutilizar Feature Branch

**Para milestone builds:** A branch é criada apenas no primeiro milestone. Milestones subsequentes reutilizam a branch existente.

```bash
# Check if branch already exists (milestone builds)
BRANCH_NAME="feature/[feature-name]"
git fetch origin

if git show-ref --verify --quiet refs/heads/$BRANCH_NAME; then
  # Branch exists - use it (subsequent milestone)
  git checkout $BRANCH_NAME
  git pull origin $BRANCH_NAME
  echo "Using existing branch: $BRANCH_NAME"
else
  # Branch doesn't exist - create it (first milestone or single feature)
  git checkout main
  git pull origin main
  git checkout -b $BRANCH_NAME
  git push -u origin $BRANCH_NAME
  echo "Created new branch: $BRANCH_NAME"
fi
```

**Verify branch:**
```bash
git branch --show-current
```

Expected output: `feature/[feature-name]`

**⚠️ Para milestones:** NUNCA crie branches separadas por milestone (ex: `feature/oms-clients`, `feature/oms-products`). Use sempre uma branch única para todo o feature set.

---

## Step 2: Estrutura de Testes

Create test file with stubs based on user stories.

### 2.1 Create Test File

Create `tests/[feature-name].spec.ts`:

```typescript
import { test, expect } from '@playwright/test';

// Feature: [Feature Name]
// Based on: specs/[feature-name]/user-stories.md

test.describe('[Feature Name]', () => {
  
  // User Story 1: [Title]
  test.skip('should [expected behavior from acceptance criteria]', async ({ page }) => {
    // TODO: Implement after task [N] is complete
  });

  test.skip('should [another acceptance criterion]', async ({ page }) => {
    // TODO: Implement after task [N] is complete
  });

  // User Story 2: [Title]
  test.skip('should [expected behavior]', async ({ page }) => {
    // TODO: Implement after task [N] is complete
  });

  // Edge cases from PM analysis
  test.skip('should handle [edge case]', async ({ page }) => {
    // TODO: Implement after task [N] is complete
  });

});
```

### 2.2 Test Writing Rules

- Tests describe **expected behavior**, not implementation details
- Each test maps to an acceptance criterion from user stories
- Use `test.skip()` initially - enable as features are built
- Tests should be readable by non-technical users

**Good test:**
```typescript
test('should show empty state when no orders exist', async ({ page }) => {
  await page.goto('/orders');
  await expect(page.getByText('No orders yet')).toBeVisible();
});
```

**Bad test:**
```typescript
test('OrdersList component renders EmptyState when data.length === 0', async ({ page }) => {
  // Too implementation-focused
});
```

---

## Step 3: Verificação do Template de Auth

**Before starting task iteration**, determine if the feature requires authentication.

### 3.1 Check if Auth is Needed

Review the user stories in `specs/[feature-name]/user-stories.md` and look for:
- User-specific data ("my orders", "my profile")
- Protected routes ("only logged-in users can...")
- Role-based access ("admins can...")
- Personalization ("show user's name", "user preferences")

### 3.2 Check if Auth is Already Set Up

```bash
# Check for auth actions
ls src/actions/auth.ts 2>/dev/null && echo "Auth actions exist" || echo "Auth actions NOT found"

# Check for user_profiles table
grep -r "user_profiles" supabase/migrations/ && echo "User profiles exist" || echo "User profiles NOT found"
```

### 3.3 Install Auth Template (if needed and not present)

If auth is required but not set up, install the template:

```bash
# 1. Database migration
TIMESTAMP=$(date +%Y%m%d%H%M%S)
cp templates/auth/migrations/00000000000000_create_user_profiles.sql \
   supabase/migrations/${TIMESTAMP}_create_user_profiles.sql

# 2. Server Actions
cp templates/auth/actions/auth.ts src/actions/auth.ts

# 3. Utilities
cp templates/auth/lib/auth-utils.ts src/lib/auth-utils.ts
cp templates/auth/lib/middleware-auth.ts src/lib/supabase/middleware-auth.ts

# 4. Components
mkdir -p src/components/features/auth
cp templates/auth/components/auth-form.tsx src/components/features/auth/
cp templates/auth/components/user-menu.tsx src/components/features/auth/
```

### 3.4 Apply Migrations & Restart Server (AUTOMATIC)

**⚠️ CRITICAL: The agent MUST run these commands automatically. NEVER tell the user to run migrations manually.**

```bash
# 1. Kill any running dev server
lsof -ti:3000 | xargs kill -9 2>/dev/null || true

# 2. Ensure Supabase is running (start if not)
npx supabase status || npx supabase start

# 3. Reset database with new migrations (applies all migrations + seed)
npm run db:reset

# 4. Regenerate types from the new schema
npm run types

# 5. Restart the server (run in background)
npm run dev &

# 6. Wait for server to be ready
sleep 5
```

**Se erro 502:** Ver `.cursor/patterns/supabase-recovery.md`

**⛔ FORBIDDEN:** Do NOT say "run `npx supabase db push`" or "the app is ready once you run migrations". The agent runs migrations immediately.

### 3.5 Seed Data (Local & Preview ONLY)

**⚠️ CRITICAL: Seeds run in LOCAL and PREVIEW environments ONLY - NEVER in production (main branch).**

| Environment | Seeds Run? | How |
|-------------|------------|-----|
| **Local** | ✅ Yes | `npm run db:reset` applies migrations + seed.sql |
| **Preview** (PR branches) | ✅ Yes | Supabase preview branches include seed data |
| **Production** (main) | ❌ Never | `npm run db:push` applies migrations only, no seed |

**Why seed data matters:**
- Enables immediate testing without manual data entry
- Reviewers can test PRs with realistic data
- E2E tests have data to work with

```bash
# Local development: reset applies migrations + seed
npm run db:reset

# Production deployment: push applies migrations only (NO seed)
npm run db:push
```

**⚠️ CRITICAL: Required Columns for auth.users Seeding**

When seeding users directly into `auth.users`, you **MUST** include ALL of these columns:

```sql
-- ✅ CORRECT: All required columns for auth.users
INSERT INTO auth.users (
  id, instance_id, email, encrypted_password, email_confirmed_at,
  created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
  aud, role, confirmation_token, recovery_token, email_change_token_new, email_change
) VALUES (
  admin_id,
  '00000000-0000-0000-0000-000000000000',
  'admin@cayena.com',
  crypt('123456', gen_salt('bf')),  -- ⚠️ MUST use crypt + gen_salt
  NOW(), NOW(), NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"display_name":"Admin User"}',
  'authenticated',
  'authenticated',
  '', '', '', ''  -- ⚠️ REQUIRED: Empty strings for token columns
);

-- ⚠️ REQUIRED: Also insert into auth.identities for login to work
INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  admin_id,
  jsonb_build_object('sub', admin_id::text, 'email', 'admin@cayena.com', 'email_verified', true, 'phone_verified', false),
  'email',
  admin_id::text,
  NOW(), NOW(), NOW()
);
```

**⛔ NEVER omit these columns - authentication WILL break:**

| Column | Required? | Value |
|--------|-----------|-------|
| `confirmation_token` | ✅ YES | `''` (empty string) |
| `recovery_token` | ✅ YES | `''` (empty string) |
| `email_change_token_new` | ✅ YES | `''` (empty string) |
| `email_change` | ✅ YES | `''` (empty string) |
| `auth.identities` row | ✅ YES | Required for email login |

**⚠️ CRITICAL: Password Hashing for Supabase Auth**

```sql
-- ✅ CORRECT: Use crypt with bcrypt salt
encrypted_password := crypt('123456', gen_salt('bf'));

-- ❌ WRONG: Do NOT use other hashing methods
-- encrypted_password := hash('123456');  -- WRONG
-- encrypted_password := md5('123456');   -- WRONG
-- encrypted_password := '123456';        -- WRONG
```

**Why this matters:** Supabase Auth expects bcrypt-hashed passwords. Using any other method will cause login failures even with correct credentials.

**⚠️ CRITICAL: Trigger Functions REQUIRE SECURITY DEFINER**

When creating trigger functions that insert into tables with RLS (like `user_profiles`), you **MUST** include `SECURITY DEFINER SET search_path = 'public'`. This line is **REQUIRED** - without it, Supabase will crash.

```sql
-- ✅ CORRECT: SECURITY DEFINER is REQUIRED for triggers on RLS tables
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
  RETURN NEW;
END;
$$;

-- ❌ WRONG: Missing SECURITY DEFINER causes Supabase to crash
-- CREATE OR REPLACE FUNCTION public.handle_new_user()
-- RETURNS TRIGGER
-- LANGUAGE plpgsql
-- AS $$  -- MISSING SECURITY DEFINER - WILL CRASH!
```

**⛔ NEVER delete or forget `SECURITY DEFINER SET search_path = 'public'`** - this line is mandatory for any trigger function that writes to RLS-protected tables.

**Use the auth template seed file:**

Copy `templates/auth/seed.sql` to your `supabase/seed.sql`:

```bash
cp templates/auth/seed.sql supabase/seed.sql
```

This template includes:
- Admin user (admin@cayena.com / 123456) with correct password hashing
- Placeholder for app-specific seeding
  
END $$;
```

**⚠️ IMPORTANT: Feature Data Seeding**

**⛔ FORBIDDEN: Creating Separate Seed Files**

| ✅ CORRECT | ❌ FORBIDDEN |
|------------|--------------|
| Update `supabase/seed.sql` | Create `supabase/seeds/clients.sql` |
| Single seed file for ALL entities | Create `supabase/seeds/orders.sql` |
| Append new INSERTs to existing seed | Create per-migration seed files |

**There is ONE seed file: `supabase/seed.sql`.** All seed data for all entities (users, clients, orders, products, etc.) goes into this single file. NEVER create separate seed files per entity or feature.

**Why single file matters:**
- `npm run db:reset` executes only `supabase/seed.sql`
- Supabase preview branches only recognize this file
- Separate files are ignored and cause empty test data

When creating migrations for new feature tables, the agent MUST also update `supabase/seed.sql` to add sample data:

**1. Role-based tables** - Grant admin user appropriate privileges:
```sql
-- Example: If you create a "sellers" table with roles
INSERT INTO public.sellers (user_id, name, role, status)
VALUES (admin_id, 'Admin User', 'manager', 'active')
ON CONFLICT DO NOTHING;
```

**2. Feature data tables** - Add realistic sample records:
```sql
-- Example: Seed sample products for testing
INSERT INTO public.products (name, price, status) VALUES
  ('Product A', 29.99, 'active'),
  ('Product B', 49.99, 'active'),
  ('Product C', 19.99, 'inactive')
ON CONFLICT DO NOTHING;

-- Example: Seed sample clients
INSERT INTO public.clients (name, email, phone) VALUES
  ('Acme Corp', 'contact@acme.com', '11999999999'),
  ('Tech Solutions', 'hello@techsol.com', '11888888888')
ON CONFLICT DO NOTHING;
```

**Seed data guidelines:**
- Add 3-5 sample records per table (enough to test pagination, filters)
- Include edge cases (active/inactive, different statuses)
- Use realistic but obviously fake data (not real customer info)
- Admin user should have highest permission level in role-based tables

**Run seed after migration:**
```bash
npm run db:reset  # Applies migrations + seed (local only)
```

**Commit the auth setup before proceeding:**
```bash
git add .
git commit -m "chore: install auth template with admin seed"
```

### 3.6 Configure Protected Routes

Edit `src/lib/supabase/middleware-auth.ts` to add your feature's protected routes:

```typescript
export const PROTECTED_ROUTES = [
  '/dashboard',
  '/[your-feature-route]', // Add your routes here
];
```

### 3.7 Configure App Entry Point (NOT in .devmode)

**Replace the default "Vibe Coding" homepage with the appropriate entry point for this app.**

**First, check if .devmode exists:**
```bash
test -f .devmode && echo "DEV MODE - Skip homepage replacement" || echo "PRODUCTION - Replace homepage"
```

**If .devmode does NOT exist**, determine the appropriate entry point based on the app type:

| App Type | Entry Point | Action |
|----------|-------------|--------|
| Internal/Authenticated | `/login` | Redirect to login page |
| Public with Auth | `/` shows public content, protected routes require login |
| Public Dashboard | `/dashboard` | Redirect to dashboard |

**For authenticated apps (most common), update `src/app/page.tsx`:**

```typescript
import { redirect } from 'next/navigation';

export default function Home() {
  // Redirect to login - the actual app starts there
  redirect('/login');
}
```

**Or for apps with a dashboard entry point:**

```typescript
import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/dashboard');
}
```

**Commit the entry point change:**
```bash
git add .
git commit -m "chore: configure app entry point"
```

**⚠️ IMPORTANT:** If `.devmode` file exists, do NOT modify the homepage. The vibe coding landing page is needed for template development.

---

## Step 4: Loop de Iteração de Tarefas

This is the core execution loop. **Follow these steps for EACH task in the backlog.**

### 🔁 For Each Task:

#### 4.1 Read Task Definition

Read the task from `specs/[feature-name]/backlog.md`:
- Definition of Done
- User Story to validate
- Files to create/modify
- Patterns to follow
- Dependencies (ensure completed first)

#### 4.2 MANDATORY: Load Guidelines Into Context

**Before implementing ANY task, use `read_file` to load these rules:**

```
read_file: .cursor/rules/200-tech-stack.mdc
read_file: .cursor/rules/300-coding-guidelines.mdc
read_file: .cursor/rules/301-backend-guidelines.mdc
read_file: .cursor/rules/302-frontend-guidelines.mdc
```

**Why this matters:** Guidelines must be **fresh in your context window**, not just referenced. This prevents drift from coding standards.

#### 4.3 Read Referenced Patterns

If the task references existing code as a pattern, read it:

```
read_file: [path from task's Pattern field]
```

This ensures you follow established conventions in the codebase.

#### 4.4 Implement the Task

Follow these rules strictly:

**Backend (Server Actions):**

**⚠️ CRITICAL: Server Actions MUST return error codes, not just `{ success: false }`.**

| Rule | Implementation |
|------|----------------|
| Location | `src/actions/[feature-name].ts` |
| **Pattern** | **Extended Result: `{ success, data?, error?, code? }`** |
| Error codes | `400` (bad input), `401` (unauthenticated), `403` (forbidden), `404` (not found), `409` (conflict), `500` (server error) |
| Error handling | Wrap external calls in try-catch |
| Logging | Use `logger` from `@/lib/logger`, NEVER `console.log` |
| Types | Strict types, NO `any`, NO unused variables |
| **⛔ FORBIDDEN** | Returning `{ success: false }` without a `code` |

```typescript
// ✅ CORRECT: Return error with semantic code
if (!user) {
  return { success: false, error: 'Not authenticated', code: 401 };
}
if (!canEdit(user)) {
  return { success: false, error: 'Not authorized', code: 403 };
}
if (!data.name) {
  return { success: false, error: 'Name is required', code: 400 };
}
const existing = await findByEmail(data.email);
if (existing) {
  return { success: false, error: 'Email already exists', code: 409 };
}

// ❌ WRONG: Generic error without code
return { success: false, error: 'Something went wrong' }; // Missing code!
```

**Backend (Route Handlers - API Endpoints):**

**⚠️ CRITICAL: Follow HTTP protocol standards. NEVER return 200 for failed requests.**

| Rule | Implementation |
|------|----------------|
| Location | `src/app/api/[endpoint]/route.ts` |
| Success codes | `200` (GET), `201` (POST create), `204` (DELETE) |
| Client errors | `400` (bad input), `401` (unauthenticated), `403` (forbidden), `404` (not found) |
| Server errors | `500` (unexpected error) |
| **⛔ FORBIDDEN** | Returning `200` with `{ success: false }` |

```typescript
// ✅ CORRECT: Proper HTTP status codes
return Response.json({ success: false, error: 'Not found' }, { status: 404 });

// ❌ WRONG: 200 status with error body
return Response.json({ success: false, error: 'Not found' }); // Missing status!
```

**Frontend (Components):**
| Rule | Implementation |
|------|----------------|
| Default | Server Components (no `"use client"`) |
| Client Components | Only when interactivity is required (onClick, useState, etc.) |
| UI Components | Use existing from `@/components/ui` - NEVER duplicate |
| Feature Components | Create in `src/components/features/[feature-name]/` |
| Styling | Tailwind only, semantic colors from theme, NO arbitrary values |
| Images | Use `next/image` with proper width, height, alt |

**Database (Migrations):**
| Rule | Implementation |
|------|----------------|
| Location | `supabase/migrations/YYYYMMDDHHMMSS_[description].sql` |
| Safety | Use `IF NOT EXISTS` / `IF EXISTS` |
| RLS | Always enable, define policies in same migration |
| **Seed data** | **Update `supabase/seed.sql` - NEVER create separate seed files** |
| After migration | **Agent runs automatically**: `npm run db:reset && npm run types` |

**⚠️ CRITICAL: After creating ANY migration, the agent MUST IMMEDIATELY run:**

```bash
# 1. Kill dev server if running
lsof -ti:3000 | xargs kill -9 2>/dev/null || true

# 2. Ensure Supabase is running
npx supabase status || npx supabase start

# 3. Apply migration and regenerate types
npm run db:reset
npm run types

# 4. Restart dev server
npm run dev &
sleep 5
```

**Se erro 502:** Ver `.cursor/patterns/supabase-recovery.md` - agente executa automaticamente.

**⛔ FORBIDDEN BEHAVIORS:**
- Do NOT say "run migrations when ready"
- Do NOT say "the app is ready once you run `npx supabase db push`"  
- Do NOT ask the user to run ANY database commands
- Do NOT skip running migrations after creating them
- Do NOT create separate seed files (e.g., `seeds/clients.sql`) - use `supabase/seed.sql` ONLY

**The agent ALWAYS runs migrations immediately after creating them. No exceptions.**

#### 4.5 Validate Against Task User Story

After implementing, verify:
- Does the code satisfy the "Definition of Done"?
- Does it pass the task-level user story: "When I [action], I see [result]"?

If not, fix before proceeding.

#### 4.6 Enable Related Tests

Find tests that correspond to this task and:
1. Remove `test.skip()` 
2. Implement the test body
3. Run `npm run test` to verify

#### 4.7 Commit the Task

```bash
git add .
git commit -m "[type]: [description]"
```

**Commit types:**
- `feat:` - New feature
- `fix:` - Bug fix
- `test:` - Test changes
- `chore:` - Migrations, config, etc.
- `refactor:` - Code improvement

**Example commits:**
```bash
git commit -m "chore: add orders table migration"
git commit -m "feat: add getOrders server action"
git commit -m "feat: add OrdersList component"
git commit -m "test: add orders listing tests"
```

#### 4.8 Update Task Status

In `specs/[feature-name]/backlog.md`, change:
```markdown
**Status:** pending
```
to:
```markdown
**Status:** complete
```

#### 4.9 Move to Next Task

Repeat from 4.1 for the next task in the backlog.

---

## Step 5: Executar Suite de Testes

After all tasks are complete:

```bash
npm run test
```

**If tests fail:**
- Fix the **code**, not the tests
- See Test Modification Guardrails below

---

## Guardrails de Modificação de Testes

Tests sometimes need to change. Follow these rules:

### ✅ Allowed Test Changes

1. **Typo fixes** - Fixing spelling in test descriptions
2. **Selector updates** - When HTML structure changes legitimately
3. **Adding more assertions** - Making tests more thorough

### ❌ Forbidden Test Changes

1. **Deleting tests** to make suite pass
2. **Weakening assertions** (e.g., `toEqual` → `toBeTruthy`)
3. **Adding `.skip()** to ignore failing tests
4. **Changing expected values** without justification

### 🔄 When a Test Needs Real Changes

If a test expectation was genuinely wrong:

1. **STOP and explain WHY** the original expectation was incorrect
2. **Show the evidence** - What did you discover that changes the requirement?
3. **Propose the new expectation** - What should the test check instead?
4. **Wait for user approval** before modifying (unless trivial typo)

**Example:**
```
I need to modify a test. Here's why:

Original test: "should show 'No orders' when list is empty"
Original expectation: Text "No orders" is visible

Issue discovered: The PM feedback specified the empty state should say 
"No orders yet. Create your first order!" not just "No orders".

Proposed change: Update test to expect "No orders yet. Create your first order!"

Do you approve this change?
```

---

## Variáveis de Ambiente (se necessário)

If the feature requires new environment variables:

**CRITICAL Checklist:**

| Location | Action |
|----------|--------|
| `.env.example` | Add with placeholder value |
| `.env.local` | Add with actual local value |
| GitHub Secrets | Add via repo Settings > Secrets |
| CI/CD test step | Update in `pr-pipeline.yml` |
| CI/CD build step | Update in `pr-pipeline.yml` |
| Vercel Dashboard | Add in Project Settings |

**For `NEXT_PUBLIC_*` variables:**
- Safe to add to GitHub Secrets (browser-exposed)
- Must be in BOTH test and build CI steps

**For server-side secrets:**
- Do NOT add to GitHub Secrets
- Configure directly in Vercel Dashboard only

---

## Estratégia de Commits

| Principle | Practice |
|-----------|----------|
| Atomic commits | One task = one commit |
| Working state | Each commit should compile and run |
| Conventional format | `type: description` in English |
| Frequent pushes | Push after every 2-3 commits |

**Para milestone builds:** Use prefixo do milestone na mensagem de commit para organização:

```bash
# Feature única
git commit -m "feat: add orders list component"

# Milestone builds - inclua identificador do milestone
git commit -m "feat(clients): add clients table migration"
git commit -m "feat(clients): add getClients server action"
git commit -m "feat(products): add products list component"
git commit -m "feat(orders): add order creation flow"
```

**Push to remote:**
```bash
git push origin feature/[feature-name]
```

---

## Lidando com Bloqueios

If you encounter a blocker during execution:

### Technical Blocker
```
🚧 BLOCKER: [Description]

Task: [Task ID and name]
Issue: [What's blocking progress]
Attempted: [What I tried]
Options:
  a) [Option 1 with tradeoffs]
  b) [Option 2 with tradeoffs]
  c) Ask for help

Which approach should I take?
```

### Requirement Clarification
```
❓ CLARIFICATION NEEDED

Task: [Task ID and name]
Question: [What needs to be clarified]
Impact: [How this affects implementation]
Default assumption: [What I'll do if no response]
```

---

## Output

- Todas as tarefas no backlog marcadas como `complete`
- Código funcionando na branch `feature/[feature-name]`
- Suite de testes passando
- Pronto para `/build-validate`

## Mensagem de Sucesso

> "Execução completa! Todas as [N] tarefas foram implementadas e commitadas.
> Branch: `feature/[feature-name]`
> Commits: [N] commits | Testes: [N] passando
> Executando fase de validação em seguida..."

---

