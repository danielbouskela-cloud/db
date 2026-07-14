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

## Completed Items

_Completed items will be moved here for historical tracking._
