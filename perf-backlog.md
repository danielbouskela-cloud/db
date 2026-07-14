# Performance Backlog: Token Optimization

> Goal: Reduce token consumption in commands/rules by ~80% through templates, scripts, and concise writing.

---

## Priority Legend

| Priority | Meaning |
|----------|---------|
| P0 | Quick win - delete/inline |
| P1 | High impact - dedup SQL/code |
| P2 | Medium - create scripts |
| P3 | Low - text trimming |

---

## Tasks

| # | Status | Priority | Category | File:Line | Fix |
|---|--------|----------|----------|-----------|-----|
| 1 | [ ] | P0 | IV-Dedup | `patterns/auth-troubleshooting.md:1-21` | Delete file (duplicates `702-auth-troubleshooting.mdc`) |
| 2 | [ ] | P0 | IV-Dedup | `patterns/supabase-recovery.md:1-10` | Inline bash into referencing files, delete file |
| 3 | [ ] | P1 | I-Template | `build-execute.md:349-400` | Remove SQL. Add: "Use `@templates/auth/seed.sql`" |
| 4 | [ ] | P1 | I-Template | `build-execute.md:408-427` | Remove SQL. Refer `@templates/auth/migrations/` |
| 5 | [ ] | P1 | I-Template | `700-database.mdc:30-56` | Remove SECURITY DEFINER SQL. Refer templates. |
| 6 | [ ] | P1 | I-Template | `700-database.mdc:70-101` | Remove `is_admin()` SQL. Create `templates/auth/migrations/admin_helper.sql` |
| 7 | [ ] | P1 | I-Template | `700-database.mdc:129-158` | Remove seed SQL. Refer `701-seed.mdc` only. |
| 8 | [ ] | P1 | I-Template | `701-seed.mdc:29-57` | Keep as single source. Remove from `700-database.mdc`. |
| 9 | [ ] | P1 | I-Template | `702-auth-troubleshooting.mdc:78-107` | Remove seed SQL. Add: "See `@templates/auth/seed.sql`" |
| 10 | [ ] | P1 | I-Template | `702-auth-troubleshooting.mdc:152-165` | Remove trigger SQL. Refer templates. |
| 11 | [ ] | P1 | I-Template | `templates/auth/README.md:230-268` | Remove troubleshooting SQL. Add: "See `702-auth-troubleshooting.mdc`" |
| 12 | [ ] | P1 | IV-Dedup | `build.md:21-34` | Remove "Mockup READ-ONLY" section. Add: "See `build-execute.md#mockups`" |
| 13 | [ ] | P1 | IV-Dedup | `ship.md:6-17` | Remove persona/translations. Add: "Follow `000-persona.mdc`" |
| 14 | [ ] | P2 | II-Script | `build-execute.md:276-290` | Create `npm run template:auth` script |
| 15 | [ ] | P2 | II-Script | `build.md:80-96` | Unify with task #14 |
| 16 | [ ] | P2 | II-Script | `build-execute.md:262-267` | Create `npm run check:auth` script |
| 17 | [ ] | P2 | II-Script | `build-execute.md:296-314` | Create `npm run db:full-reset` (kill + start + reset + types + dev) |
| 18 | [ ] | P2 | II-Script | `build-execute.md:636-650` | Remove duplicate. Refer `npm run db:full-reset` |
| 19 | [ ] | P2 | II-Script | `clean-up.md:227-271` | Create `npm run clean:app-files` script |
| 20 | [ ] | P2 | II-Script | `clean-up.md:44-51` | Create `npm run diff:categorize` script |
| 21 | [ ] | P2 | II-Script | `run-server.md:84-103` | Create `npm run setup:env` script |
| 22 | [ ] | P2 | II-Script | `setup.md:407-427` | Remove duplicate. Refer `npm run setup:env` |
| 23 | [ ] | P2 | II-Script | `ship.md:27-38` | Create `npm run lint:all` (jscpd) |
| 24 | [ ] | P2 | I-Template | `build-execute.md:125-158` | Create `templates/tests/example.spec.ts` |
| 25 | [ ] | P2 | IV-Dedup | `design.md:156-176` | Create `patterns/browser-tools.md`, reference it |
| 26 | [ ] | P2 | IV-Dedup | `build-validate.md:301-313` | Remove browser tools table. Refer `patterns/browser-tools.md` |
| 27 | [ ] | P3 | III-Verbose | `clean-up.md:61-63` | Replace with: "**Auto-discard:**" |
| 28 | [ ] | P3 | III-Verbose | `clean-up.md:117-127` | Remove repeated "🗑️ Remover" column |
| 29 | [ ] | P3 | III-Verbose | `build-execute.md:3` | Trim to: "Execute backlog tasks. Follow guardrails." |
| 30 | [ ] | P3 | III-Verbose | `build-execute.md:34-39` | Delete "Why this matters" explanation |
| 31 | [ ] | P3 | III-Verbose | `build-plan.md:31` | Delete "Why:" explanation paragraph |
| 32 | [ ] | P3 | III-Verbose | `setup.md:40-88` | Extract to `setup-homebrew.md`, link it |
| 33 | [ ] | P3 | III-Verbose | `setup.md:258-314` | Extract to `setup-docker.md`, link it |
| 34 | [ ] | P3 | III-Verbose | `setup.md:345-374` | Merge into `setup-docker.md` |
| 35 | [ ] | P3 | III-Verbose | `700-database.mdc:various` | Remove all "Why this matters:" explanations |
| 36 | [ ] | P3 | III-Verbose | `build-execute.md:746-758` | Replace ASCII art with simple numbered list |
| 37 | [ ] | P3 | III-Verbose | `build-execute.md:986-996` | Trim to: "✅ Complete. [N] tasks. Tests passing." |
| 38 | [ ] | P3 | III-Verbose | `build.md:115-162` | Replace ASCII art with simple table |
| 39 | [ ] | P3 | V-Structure | `design/benchmarks.md:1-172` | Move to external docs or compress to top 10 refs |
| 40 | [ ] | P3 | V-Structure | `design/internal-reference.md:1-312` | Split into smaller focused files |

---

## Summary

| Priority | Count | Est. Lines Saved |
|----------|-------|------------------|
| P0 | 2 | ~30 |
| P1 | 12 | ~400 |
| P2 | 13 | ~300 |
| P3 | 13 | ~300 |
| **Total** | **40** | **~1030** |

---

## Completion Tracking

- [ ] Phase 1: P0 tasks (quick deletions)
- [ ] Phase 2: P1 tasks (SQL dedup)
- [ ] Phase 3: P2 tasks (scripts)
- [ ] Phase 4: P3 tasks (text trimming)

