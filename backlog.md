# Product Backlog

This file tracks planned features, improvements, and technical debt.

---

## Backlog Items

### 🔦 Lighthouse CI Integration

**Priority:** Medium  
**Added:** 2025-11-27

**Description:**  
Add automated Lighthouse audits to the CI pipeline that run on preview deployments and post results as PR comments.

**Requirements:**
- Install `@lhci/cli` in CI workflow
- Run audits against Vercel preview URL after deployment
- Parse results and post as sticky PR comment
- Track scores for performance, accessibility, SEO, best practices

**Notes:**  
Removed from initial CI pipeline due to complexity. The `@lhci/cli` package has dependency vulnerabilities and the workflow was unreliable. Revisit when Lighthouse CI stabilizes or consider alternatives like Vercel's built-in analytics.

---

### 🐳 Local Development with Docker + Supabase

**Priority:** Medium  
**Added:** 2025-11-27

**Description:**  
Enable local Supabase development using Docker Desktop. This would allow developers to run a full local database without needing remote Supabase credentials.

**Benefits:**
- Offline development capability
- Faster iteration (no network latency)
- Free tier limits don't apply locally
- Better testing isolation

**Requirements:**
- Docker Desktop installation guide
- `npx supabase start` workflow
- Auto-generation of `.env.local` from local Supabase output
- FAQ for Docker troubleshooting

**Notes:**  
Removed from initial setup to simplify onboarding. Revisit when user base is more technical or when Docker installation can be streamlined.

---

### 🤖 Automated Reviewer Agent

**Priority:** Low  
**Added:** 2025-11-28

**Description:**  
Create an agent command (`/review` or similar) that automatically validates a feature against its success criteria, navigates the preview deployment, and triggers `/ship` if everything passes.

**Workflow:**
1. Read the feature's success criteria (from PR description, linked issue, or conversation context)
2. Navigate to the preview URL using browser tools
3. Execute each success criterion as a test (click flows, verify content, check behavior)
4. Generate a pass/fail report with screenshots
5. If all criteria pass, automatically call `/ship` to merge and deploy
6. If any fail, report findings and ask for user confirmation before proceeding

**Requirements:**
- Parse success criteria from PR description or feature spec
- Use browser MCP tools to navigate and interact with preview deployment
- Screenshot capture for evidence/debugging
- Clear pass/fail reporting in plain language
- Safety check before auto-shipping (optional user confirmation)
- Integration with existing `/ship` command

**Benefits:**
- Reduces manual QA time
- Ensures features meet acceptance criteria before shipping
- Creates audit trail with screenshots
- Enables faster iteration for non-technical users

**Notes:**  
This would complete the "vibe coding" loop: `/design` → `/ship` (PR creation) → `/review` (automated QA) → `/ship` (merge). Consider adding a "dry run" mode that validates without shipping.

---

## Completed Items

_Completed items will be moved here for historical tracking._
