# Plan

Create production-ready implementation plan. Analyze mockup, identify milestones/epics, generate dependency graph, define success criteria, create task backlog.

---

## ⚠️ Production-Ready Target

Plan ALWAYS targets production implementation:
- Real Supabase tables with migrations (not mock data)
- RLS policies for all tables (not open access)
- Server Actions with proper error handling (not client-side fetches)
- E2E tests covering all user stories (not manual testing only)

**Mockup is reference only.** We build the real implementation.

---

## ⚠️ No Code in Planning

Backlog describes WHAT to build, not HOW.

| ✅ DO | ❌ DON'T |
|-------|----------|
| "Create RLS policies: admins CRUD all, users read all and update own" | Full SQL CREATE POLICY statements |
| "Server Action with Result pattern, admin-only check" | Full TypeScript function implementation |
| "Table with columns: name, email, role badge, action menu" | Full TSX component code |

---

## Inputs

- Mockup: `src/app/mockups/[feature-name]/`
- User feedback from design loop

---

## Algorithm

### Step 1: Load Mockup

```
1. Read all files in src/app/mockups/[feature-name]/
2. Identify all interactive elements (buttons, forms, links)
3. Note all data displayed (lists, cards, tables)
4. Map all possible user actions
```

---

### Step 2: Engineering Manager Analysis

**Assume EM role.** Identify technical scope, risks, and architecture.

#### 2.1 Load Constraints

```
read_file: .cursor/rules/200-tech-stack.mdc
read_file: .cursor/rules/500-security.mdc
read_file: .cursor/rules/700-database.mdc
```

#### 2.2 Identify Entities

List all database entities required:
- Tables needed
- Relationships (FKs)
- Auth requirements (user-specific data, protected routes, roles)

#### 2.3 Flag Risks

Present risks with mitigations:

```
⚠️ ENGINEERING RISKS

1. [SECURITY] Description
   Mitigation: Proposed solution

2. [PERFORMANCE] Description
   Mitigation: Proposed solution

3. [DATABASE] Migration required
   Tables: [list]
   RLS: [policies needed]

4. [ARCHITECTURE] Decision
   Recommendation: [approach]
```

---

### Step 3: Identify Milestones/Epics

**Determine if feature needs splitting.**

#### 3.1 Scope Check

| Indicator | Threshold | Split? |
|-----------|-----------|--------|
| Database entities | 4+ tables | Yes |
| Independent CRUDs | 3+ modules | Yes |
| Estimated tasks | >15 tasks | Yes |
| Complex dependencies | Modules depend on each other | Yes |

#### 3.2 If Large Scope → Create Milestone Plan

Group entities into testable milestones. Order by dependencies (foundation first).

**Output:** `specs/[feature-name]/milestones.md`

```markdown
# Milestone Plan: [Feature Name]

## Overview
- Total milestones: [N]
- Single branch: `{project-name}-{version}-{feature}-{model}-{cursor}`

## Milestones

### Milestone A: [Name] (Foundation)
- **Entities**: [tables]
- **Features**: [list]
- **Testable independently**: Yes/No
- **Dependencies**: None

### Milestone B: [Name]
- **Entities**: [tables]
- **Features**: [list]
- **Testable independently**: Yes/No
- **Dependencies**: Milestone A

## Execution Order
A → B → C (respecting dependencies)
```

**Division rules:**
- Each milestone must be testable independently
- Dependencies respected (don't start B if depends on incomplete A)
- Foundation first (auth, base tables, configs in initial milestone)
- Manageable size (4-8 tasks per milestone)

#### 3.3 If Small Scope → Single Feature

Proceed directly to Step 4.

---

### Step 4: Break Down Work

**For each milestone (or single feature):**

#### 4.1 Product Manager Analysis

**Surface edge cases and clarify flows.**

Ask user about:
- What happens when user performs action X?
- Error states? Success states?
- Required vs optional data?
- Loading states?
- Empty data behavior?
- Permissions (who can see/do what)?

**Output:** List of clarified edge cases and user-confirmed behaviors.

#### 4.2 Product Designer Analysis

**Ensure UX is complete and intuitive.**

Ask user about:
- UX dead-ends? (user gets stuck)
- All states covered? (loading, error, empty, success)
- Micro-interactions documented?
- Flow intuitive?
- Touch targets adequate for mobile?

**Output:** List of confirmed UX states and transitions.

---

### Step 5: Generate Dependency Graph

**Map task dependencies.**

For each identified task:
- List prerequisites (other tasks that must complete first)
- Identify parallel work opportunities
- Order tasks: foundation → dependencies → dependent

**Output:** Ordered task list with dependency chain.

---

### Step 6: Create Success Criteria

**Define acceptance criteria for E2E tests.**

#### 6.1 Feature Story

```markdown
## Feature: [Feature Name]

As a [user type],
When I [action sequence],
I expect [observable outcome].
```

#### 6.2 Acceptance Criteria Table

```markdown
### Acceptance Criteria

| ID | Criterion | E2E Test? | Test Steps |
|----|-----------|-----------|------------|
| AC1 | Users can log in with email/password | ✅ | goto /login → fill email/password → submit → expect /dashboard |
| AC2 | Invalid credentials show error message | ✅ | goto /login → fill wrong credentials → submit → expect error visible |
| AC3 | Empty form shows validation errors | ✅ | goto /login → click submit → expect "required" messages |
| AC4 | Database has admin seed user | ❌ | (verified by AC1 passing) |
```

**Rules:**
- ✅ = Becomes Playwright test
- ❌ = Verified indirectly or not UI-testable
- Test Steps = Pseudo-code for test generation

---

### Step 7: Create Tasks

**Generate task backlog with high-level guidance (no code).**

#### 7.1 Task Summary Table

```markdown
## Tasks

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 1 | Create [entity] table migration | pending | none |
| 2 | Create [entity] Server Actions | pending | 1 |
| 3 | Create [entity] List Component | pending | 2 |
```

#### 7.2 Task Details

For each task:

```markdown
## Task [N]: [Task Name]

**Status:** pending
**Depends On:** [Task IDs or "none"]

### Deliverable
[What exists when this task is done - one sentence]

### Guidance
- **Schema**: [columns and types, one line each]
- **RLS**: [policy rules in plain English]
- **Actions**: [function names and what they do]
- **UI**: [components and their behavior]
- **Files**: [paths to create/modify]

### Notes
[Any risks or special considerations from EM analysis]
```

**Example - Database Task:**
```markdown
## Task 1: Create user_profiles Migration

**Status:** pending
**Depends On:** none

### Deliverable
Migration creates `user_profiles` table with role-based access control.

### Guidance
- **Schema**: id (UUID, FK auth.users), display_name (TEXT), role (ENUM: admin|analyst), avatar_url (TEXT?), is_active (BOOL), timestamps
- **RLS**: Enable RLS. Admins can CRUD all profiles. Users can read all and update only their own (except role).
- **Files**: `supabase/migrations/[timestamp]_create_user_profiles.sql`

### Notes
⚠️ Trigger needed for auto-creating profile on signup
```

**Example - Server Action Task:**
```markdown
## Task 2: Create User Server Actions

**Status:** pending
**Depends On:** 1

### Deliverable
Server Actions for user CRUD operations in `src/actions/users.ts`.

### Guidance
- **Actions**: getUsers (admin only, list all), getUserById, createUser (admin only, creates auth + profile), updateUser, deactivateUser (soft delete)
- **Pattern**: Result pattern with success/error/code. Check admin role before mutations.
- **Files**: `src/actions/users.ts`

### Notes
⚠️ createUser requires service role key for admin API
```

**Example - Component Task:**
```markdown
## Task 3: Create Users List Component

**Status:** pending
**Depends On:** 2

### Deliverable
Client component displaying users in a table with actions.

### Guidance
- **UI**: Table with avatar (initials), name, email, role badge (magic=admin, info=analyst), status badge, action menu (edit, deactivate)
- **States**: Empty state, loading skeleton
- **Files**: `src/components/features/users/users-list.tsx`
```

---

### Step 8: Save Results

**Create specs folder structure.**

**Single feature:**
```
specs/[project-name]/
├── project.json       # Project metadata (auto-created by npm run start-feature)
└── backlog.md         # Feature story + acceptance criteria + tasks
```

**Milestone builds:**
```
specs/[project-name]/
├── project.json               # Project metadata
├── milestones.md              # Overall milestone plan with dependencies
├── milestone-a-[name]/
│   └── backlog.md             # Feature story + acceptance criteria + tasks
├── milestone-b-[name]/
│   └── backlog.md
└── ...
```

#### 8.1 Create project.json (if missing)

```json
{
  "name": "[project-name]",
  "version": "v1",
  "feature": "[feature-name]",
  "model": "claude",
  "cursorVersion": "0.47",
  "branch": "[project-name]-v1-[feature]-claude-0.47",
  "createdAt": "[YYYY-MM-DD]",
  "description": "[Brief description]"
}
```

#### 8.2 Create backlog.md

```markdown
# [Feature Name] - Backlog

Generated: [date]
Mockup: src/app/mockups/[feature-name]/

---

## Feature: [Feature Name]

As a [user type],
When I [action sequence],
I expect [observable outcome].

### Acceptance Criteria (E2E Tests)

| ID | Criterion | E2E? | Test Steps |
|----|-----------|------|------------|
| AC1 | [Testable criterion] | ✅ | [action sequence] → expect [result] |
| AC2 | [Another criterion] | ✅ | [action sequence] → expect [result] |

---

## Tasks

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 1 | ... | pending | none |
| 2 | ... | pending | 1 |

---

## Task 1: [Name]

**Status:** pending
**Depends On:** none

### Deliverable
[One sentence]

### Guidance
- **Schema/Actions/UI**: [high-level description]
- **Files**: [paths]

### Notes
[Risks if any]

---

## Requirements Traceability

| Acceptance Criterion | Verified By Task(s) |
|---------------------|---------------------|
| AC1 | Tasks 1, 2, 3 |
| AC2 | Tasks 2, 4 |
```

**⛔ Do NOT create separate `user-stories.md` files. Everything goes in `backlog.md`.**

---

## Output

**Single feature:**
- `specs/[project-name]/project.json` - Project metadata
- `specs/[project-name]/backlog.md` - Feature story + acceptance criteria + tasks

**Milestone builds:**
- `specs/[project-name]/project.json` - Project metadata
- `specs/[project-name]/milestones.md` - Milestone plan with dependencies
- `specs/[project-name]/milestone-a-[name]/backlog.md` - Backlog for each milestone

---

## Success Message

**Single feature:**
> "Planning complete!
> - `specs/[feature-name]/backlog.md` with [N] tasks and [M] acceptance criteria for E2E tests
> ⚠️ Risks: [summary]
> Review the plan. When approved, proceed to execution."

**Milestone builds:**
> "Planning complete for large system!
> - [N] milestones identified: [A] → [B] → [C]
> - Single branch: `{project-name}-{version}-{feature}-{model}-{cursor}`
> - Total: [N] tasks, [M] acceptance criteria for E2E tests
>
> Review plan in `specs/[feature-name]/milestones.md`.
> We'll approve and execute one milestone at a time.
> Start with Milestone A?"


