# Build Execute

Execute backlog tasks following this step-by-step algorithm.

---

## ⚠️ Production Code Only

**Every task produces production-ready code:**
- NO mock data - All data from/to Supabase
- NO placeholder implementations - Server Actions actually work
- NO skipped security - RLS policies required for all tables
- NO untested code - Every feature has E2E tests

**Mockup files are READ-ONLY** - Read for reference, never modify `src/app/mockups/`.

---

## Input

- Backlog: `specs/[feature-name]/backlog.md` (contains feature story, acceptance criteria, task backlog)

---

## Algorithm

### Step 1: Setup Branch

```bash
npm run start-feature -- --project=[project-name] --feature=[feature-name]
git branch --show-current  # Verify: {project-name}-{version}-{feature}-{model}-{cursor}
```

**Branch naming:** `{project-name}-{project-version}-{feature}-{model}-{cursor-version}`

**For milestones:** Use ONE branch for entire feature set. Never create separate branches per sub-milestone.

---

### Step 2: Setup Auth (If Needed)

**2.1 Check if auth is required:**
- Review `specs/[feature-name]/backlog.md` for: user-specific data, protected routes, role-based access, personalization

**2.2 Check if auth exists:**
```bash
npm run template:check
```

**2.3 Install auth template (if needed):**
```bash
npm run template:auth
cp templates/auth/seed.sql supabase/seed.sql
```

**2.4 Apply migrations & restart (AUTOMATIC):**
```bash
npm run db:full-reset && npm run dev &
sleep 5
```

**If 502 error:** `npx supabase stop && npx supabase start`

**If auth error:** See `.cursor/rules/702-auth-troubleshooting.mdc` - try 3 fixes first.

**2.5 Configure protected routes:**
Edit `src/lib/supabase/middleware-auth.ts` to add feature routes.

**2.6 Commit auth setup:**
```bash
git add .
git commit -m "chore: install auth template with admin seed"
```

**⛔ FORBIDDEN:** Never ask user to run migrations manually. Agent runs them automatically.

---

### Step 3: Generate E2E Tests from Acceptance Criteria

**3.1 Create test file structure:**

For milestones:
```
tests/[feature-name]/[milestone-a].spec.ts
tests/[feature-name]/[milestone-b].spec.ts
```

For single features:
```
tests/[feature-name].spec.ts
```

**3.2 Generate tests:**

Read acceptance criteria from `backlog.md` (marked with `✅` E2E). Create one test per criterion:

```typescript
import { test, expect } from '@playwright/test';

test.describe('[Feature/Milestone Name]', () => {
  // AC1: [Description]
  test('descriptive name matching acceptance criterion', async ({ page }) => {
    // ARRANGE: Navigate or set up state
    await page.goto('/route');
    
    // ACT: Perform user action(s)
    await page.getByRole('button', { name: /submit|enviar/i }).click();
    
    // ASSERT: Verify observable outcome (REQUIRED - at least one)
    await expect(page.getByText(/success|sucesso/i)).toBeVisible();
    // OR
    await expect(page).toHaveURL('/success');
  });
});
```

**Test rules:** Describe user behavior (not implementation), use accessible selectors (`getByRole`, `getByLabel`, `getByText`), one test = one AC, use regex for flexibility (`/sign in|login|entrar/i`), tests FAIL initially (TDD).

**⛔ FORBIDDEN:** Tautology (`expect(true).toBe(true)`), self-reference (`expect(x).toBe(x)`), `test.skip()`, empty bodies, commented assertions, no assertions. **Every test MUST have at least one `expect()` assertion.**

---

### Step 4: Task Execution Loop

**For each task with `Status: pending` in `backlog.md`:**

#### 4.1 Pull Task

Read task from `specs/[feature-name]/backlog.md`:
- Task ID and description
- Definition of Done
- User Story
- Files to create/modify
- Patterns to follow
- Dependencies (ensure completed first)

#### 4.2 Assess Success Criteria

Identify acceptance criteria related to this task:
- Which ACs does this task satisfy?
- What tests should pass after implementation?

#### 4.3 Load Guidelines (MANDATORY)

Before implementing, load these rules into context:

```
read_file: .cursor/rules/200-tech-stack.mdc
read_file: .cursor/rules/300-coding-guidelines.mdc
read_file: .cursor/rules/301-backend-guidelines.mdc
read_file: .cursor/rules/302-frontend-guidelines.mdc
```

**Why:** Guidelines must be fresh in context window to prevent drift.

#### 4.4 Read Referenced Patterns

If task references existing code:
```
read_file: [path from task's Pattern field]
```

#### 4.5 Write E2E Tests for Success Criteria

For each acceptance criterion related to this task:
- Write test if not already written
- Test should FAIL initially (TDD)
- Follow test structure from Step 3.2

#### 4.6 Implement Feature

**Backend (Server Actions):** `src/actions/[feature-name].ts` | Pattern: `{ success, data?, error?, code? }` | Error codes: `400` (bad input), `401` (unauthenticated), `403` (forbidden), `404` (not found), `409` (conflict), `500` (server error) | Use `logger` from `@/lib/logger`, NEVER `console.log` | Strict types, NO `any` | ⛔ FORBIDDEN: `{ success: false }` without `code`

```typescript
// ✅ CORRECT
if (!user) return { success: false, error: 'Not authenticated', code: 401 };
if (!data.name) return { success: false, error: 'Name is required', code: 400 };
// ❌ WRONG: return { success: false, error: 'Error' }; // Missing code!
```

**Backend (Route Handlers):** `src/app/api/[endpoint]/route.ts` | Success: `200` (GET), `201` (POST), `204` (DELETE) | Client errors: `400`, `401`, `403`, `404` | Server errors: `500` | ⛔ FORBIDDEN: `200` with `{ success: false }`

```typescript
// ✅ CORRECT: return Response.json({ error: 'Not found' }, { status: 404 });
// ❌ WRONG: return Response.json({ error: 'Not found' }); // Missing status!
```

**Frontend:** Default Server Components (no `"use client"`) | Client Components only when interactivity required | Use existing `@/components/ui` - NEVER duplicate | Feature components: `src/components/features/[feature-name]/` | Tailwind only, semantic colors, NO arbitrary values | Use `next/image` with width, height, alt

**Database:** `supabase/migrations/YYYYMMDDHHMMSS_[description].sql` | Use `IF NOT EXISTS` / `IF EXISTS` | Always enable RLS, define policies in same migration | Seed: Update `supabase/seed.sql` ONLY (single file for ALL entities) | After migration: Agent runs `npm run db:full-reset && npm run dev &` automatically

**⛔ FORBIDDEN:** Asking user to run migrations, skipping migrations, creating separate seed files. **Agent ALWAYS runs migrations immediately.**

**Seed guidelines:** Add 3-5 sample records per table, include edge cases, admin user has highest permission level.

#### 4.7 Validate Implementation

Verify:
- Code satisfies "Definition of Done"
- Task-level user story passes: "When I [action], I see [result]"

If not, fix before proceeding.

#### 4.8 Run Tests

```bash
npm run test -- tests/[feature-name]/[milestone].spec.ts --reporter=list
```

**Expected:**
- Early tasks: Most tests fail (not yet implemented)
- Middle tasks: Some pass, some fail
- Final tasks: All should pass

**If previously passing test now fails:** Regression detected. Fix before continuing.

**If test fails:** Fix the CODE, not the test. Only modify test if acceptance criterion was wrong (requires user approval).

#### 4.9 Commit Task

```bash
git add .
git commit -m "[type]: [description]"
```

**Commit types:** `feat:`, `fix:`, `test:`, `chore:`, `refactor:`

**For milestones:** Include milestone identifier:
```bash
git commit -m "feat(clients): add clients table migration"
git commit -m "feat(products): add products list component"
```

#### 4.10 Mark Task Complete

In `specs/[feature-name]/backlog.md`, change:
```markdown
**Status:** pending
```
to:
```markdown
**Status:** complete
```

#### 4.11 Move to Next Task

Repeat from 4.1 for next `Status: pending` task.

---

### Step 5: Milestone Test Gate (BLOCKING)

**After all tasks complete, ALL milestone tests MUST pass:**

```bash
npm run test -- tests/[feature-name]/[milestone].spec.ts
```

**Expected output: all green ✓**

**If tests fail:**
1. Read failure message
2. Identify failing acceptance criterion
3. Fix implementation (NOT the test)
4. Re-run tests
5. Repeat until passing

**Auth errors:** See `702-auth-troubleshooting.mdc` first.

**⛔ Do NOT:**
- Skip failing tests with `test.skip()`
- Weaken assertions to make tests pass
- Delete tests
- Modify test expectations without user approval

**Gate output:** Report `✅ PASSED` with test count, duration, verified ACs. If blocked: Report `🚧 BLOCKED` with failing tests, attempted fixes, and options (continue debugging, ask user, modify AC with approval).

---

## Test Modification Rules

**Tests are the contract between ACs and implementation.** ✅ Allowed (no approval): Typo fixes, selector updates (when behavior same), adding assertions, regex flexibility. ❌ Forbidden: Deleting tests, `test.skip()`, weakening assertions, removing assertions, tautology/circular assertions.

**If AC itself was wrong:** STOP execution → Explain proposed change → Wait for approval → Only then modify test.

---

## Environment Variables (If Needed)

**Checklist:** `.env.example` (placeholder), `.env.local` (actual value), GitHub Secrets (repo Settings), CI/CD (`pr-pipeline.yml` test + build), Vercel Dashboard. **For `NEXT_PUBLIC_*`:** Safe for GitHub Secrets, must be in BOTH CI steps. **For server-side secrets:** Vercel Dashboard only, NOT GitHub Secrets.

---

## Handling Blockers

**Technical:** Report `🚧 BLOCKER` with task ID, issue, attempted fixes, options with tradeoffs. **Requirement:** Report `❓ CLARIFICATION NEEDED` with task ID, question, impact, default assumption.

---

## Output

- All tasks in backlog marked as `complete`
- Code working on branch `{project-name}-{version}-{feature}-{model}-{cursor}`
- **All milestone E2E tests passing** (Milestone Test Gate cleared)
- Ready for `/build-validate`

**Success message:**
> "✅ Execution complete. [N] tasks, [M] tests passing. Ready for /build-validate."
