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
| 1 | [⚠️] | P0 | IV-Dedup | `patterns/auth-troubleshooting.md:1-21` | **MANUAL DELETE** (file protected) |
| 2 | [✓] | P0 | IV-Dedup | `patterns/supabase-recovery.md:1-10` | Inlined. **MANUAL DELETE** (file protected) |
| 3 | [✓] | P1 | I-Template | `build-execute.md:349-400` | Removed ~70 lines SQL. Refer templates. |
| 4 | [✓] | P1 | I-Template | `build-execute.md:408-427` | Merged with task 3 |
| 5 | [✓] | P1 | I-Template | `700-database.mdc:30-56` | Removed ~25 lines SQL. Refer templates. |
| 6 | [✓] | P1 | I-Template | `700-database.mdc:70-101` | Created `templates/auth/migrations/00000000000001_admin_helper.sql` |
| 7 | [✓] | P1 | I-Template | `700-database.mdc:129-158` | Removed ~55 lines SQL. Refer 701-seed. |
| 8 | [✓] | P1 | I-Template | `701-seed.mdc:29-57` | Simplified. Now references templates. |
| 9 | [✓] | P1 | I-Template | `702-auth-troubleshooting.mdc:78-107` | Rewrote entire file. ~170 lines → ~40 lines |
| 10 | [✓] | P1 | I-Template | `702-auth-troubleshooting.mdc:152-165` | Merged with task 9 |
| 11 | [✓] | P1 | I-Template | `templates/auth/README.md:230-268` | Simplified troubleshooting to table. |
| 12 | [✓] | P1 | IV-Dedup | `build.md:21-34` | Replaced with 1-line reference. |
| 13 | [✓] | P1 | IV-Dedup | `ship.md:6-17` | Removed persona section. |
| 14 | [✓] | P2 | II-Script | `build-execute.md:276-290` | Created `scripts/templates.ts` + `npm run template:auth` |
| 15 | [✓] | P2 | II-Script | `build.md:80-96` | Updated to use `npm run template:auth` |
| 16 | [✓] | P2 | II-Script | `build-execute.md:262-267` | Created `npm run template:check` |
| 17 | [✓] | P2 | II-Script | `build-execute.md:296-314` | Created `npm run db:full-reset` |
| 18 | [✓] | P2 | II-Script | `build-execute.md:636-650` | Replaced with 1-line script ref |
| 19 | [⏭️] | P2 | II-Script | `clean-up.md:227-271` | Skipped - complex script, low ROI |
| 20 | [⏭️] | P2 | II-Script | `clean-up.md:44-51` | Skipped - complex script, low ROI |
| 21 | [✓] | P2 | II-Script | `run-server.md:84-103` | Created `npm run setup:env`. ~25 lines → 1 line |
| 22 | [✓] | P2 | II-Script | `setup.md:407-427` | Replaced with `npm run setup:env` |
| 23 | [✓] | P2 | II-Script | `ship.md:27-38` | Created `npm run lint:all` in package.json |
| 24 | [⏭️] | P2 | I-Template | `build-execute.md:125-158` | Skipped - test examples are context-dependent |
| 25 | [⏭️] | P2 | IV-Dedup | `design.md:156-176` | Skipped - browser tools ref useful in context |
| 26 | [⏭️] | P2 | IV-Dedup | `build-validate.md:301-313` | Skipped - browser tools ref useful in context |
| 27 | [✓] | P3 | III-Verbose | `clean-up.md:61-63` | Removed redundant text |
| 28 | [⏭️] | P3 | III-Verbose | `clean-up.md:117-127` | Skipped - table structure is useful |
| 29 | [✓] | P3 | III-Verbose | `build-execute.md:3` | Trimmed intro |
| 30 | [✓] | P3 | III-Verbose | `build-execute.md:34-39` | Removed "Why this matters" |
| 31 | [✓] | P3 | III-Verbose | `build-plan.md:31` | Removed "Why:" paragraph |
| 32 | [⏭️] | P3 | III-Verbose | `setup.md:40-88` | Skipped - Homebrew guide is user-facing |
| 33 | [⏭️] | P3 | III-Verbose | `setup.md:258-314` | Skipped - Docker guide is user-facing |
| 34 | [⏭️] | P3 | III-Verbose | `setup.md:345-374` | Skipped - Docker guide is user-facing |
| 35 | [✓] | P3 | III-Verbose | `700-database.mdc:various` | Already removed in tasks 5-7 |
| 36 | [✓] | P3 | III-Verbose | `build-execute.md:746-758` | Replaced ASCII with numbered list |
| 37 | [✓] | P3 | III-Verbose | `build-execute.md:986-996` | Trimmed success message |
| 38 | [✓] | P3 | III-Verbose | `build.md:115-162` | Replaced ASCII with simple text |
| 39 | [⏭️] | P3 | V-Structure | `design/benchmarks.md:1-172` | Skipped - reference doc, rarely loaded |
| 40 | [⏭️] | P3 | V-Structure | `design/internal-reference.md:1-312` | Skipped - reference doc, rarely loaded |

---

## Summary

| Priority | Total | Done | Skipped | Lines Saved |
|----------|-------|------|---------|-------------|
| P0 | 2 | 1 | 1 (manual) | ~20 |
| P1 | 11 | 11 | 0 | ~350 |
| P2 | 13 | 7 | 6 | ~150 |
| P3 | 14 | 8 | 6 | ~150 |
| **Total** | **40** | **27** | **13** | **~670** |

---

## Completion Tracking

- [x] Phase 1: P0 tasks (quick deletions) - 1 done, 1 needs manual delete
- [x] Phase 2: P1 tasks (SQL dedup) - ALL DONE
- [x] Phase 3: P2 tasks (scripts) - 7 done, 6 skipped (low ROI)
- [x] Phase 4: P3 tasks (text trimming) - 8 done, 6 skipped (user-facing docs)

## Manual Actions Required

1. **Delete** `.cursor/patterns/auth-troubleshooting.md` (duplicate)
2. **Delete** `.cursor/patterns/supabase-recovery.md` (inlined)

