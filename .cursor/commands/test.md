# Test

Validate feature through automated tests and visual validation. Confirms acceptance criteria are correctly implemented.

---

## Inputs

**Single feature:**
- Backlog: `specs/[feature-name]/backlog.md`
- Tests: `tests/[feature-name].spec.ts`

**Milestone builds:**
- Backlog: `specs/[feature-name]/milestone-[x]-[name]/backlog.md`
- Tests: `tests/[feature-name]/[milestone].spec.ts`
- Milestone plan: `specs/[feature-name]/milestones.md`

**Common:**
- Server running at `http://localhost:3000`

---

## Algorithm

### Step 1: Run Automated Tests (FIRST)

**⚠️ Run automated tests BEFORE any manual validation.**

```bash
# For single feature
npm run test -- tests/[feature-name].spec.ts

# For milestone
npm run test -- tests/[feature-name]/[milestone].spec.ts
```

**If tests fail:** Go back to `/build`. Do NOT proceed with validation.

**🔐 If error is auth-related:** Read `.cursor/rules/702-auth-troubleshooting.mdc` FIRST and apply 3 fixes in order before trying other strategies.

**If tests pass:** Continue to visual validation.

---

### Step 2: Load Acceptance Criteria

```
read_file: specs/[feature-name]/backlog.md
```

Extract **Acceptance Criteria** table. Visual validation confirms these criteria beyond what automated tests can verify (UX quality, visual design, etc.).

---

### Step 3: Visual Validation

**For each acceptance criterion, perform visual validation:**

#### 3.1 Navigate to Starting Point

```
mcp_cursor-ide-browser_browser_navigate(url: "http://localhost:3000/[route]")
```

#### 3.2 Capture Initial State

```
mcp_cursor-ide-browser_browser_snapshot()
```

#### 3.3 Execute Acceptance Criterion Actions

**Click actions:**
```
mcp_cursor-ide-browser_browser_click(element: "[description]", ref: "[ref from snapshot]")
```

**Type actions:**
```
mcp_cursor-ide-browser_browser_type(element: "[description]", ref: "[ref]", text: "[input]")
```

**Select actions:**
```
mcp_cursor-ide-browser_browser_select_option(element: "[description]", ref: "[ref]", values: ["[value]"])
```

**Wait for changes:**
```
mcp_cursor-ide-browser_browser_wait_for(text: "[expected text]")
```

#### 3.4 Verify Expected Outcome

```
mcp_cursor-ide-browser_browser_snapshot()
```

Check if the "I expect [observable outcome]" is true.

#### 3.5 Check Acceptance Criteria

For each acceptance criterion:
- [ ] Is the criterion satisfied?
- [ ] Can it be observed in the snapshot?
- [ ] Are there any unexpected behaviors?

#### 3.6 Record Result

Score the acceptance criterion:
- **PASS** ✅ - Criterion satisfied, UX is good
- **PARTIAL** ⚠️ - Works but UX needs improvement
- **FAIL** ❌ - Criterion not satisfied (should have been caught by tests)

---

### Step 4: Test Responsiveness

**For each key flow, test at multiple viewports:**

#### 4.1 Mobile (390 x 844)

```
mcp_cursor-ide-browser_browser_resize(width: 390, height: 844)
mcp_cursor-ide-browser_browser_snapshot()
```

Check:
- [ ] Layout adapts correctly
- [ ] Touch targets are adequate (min 44px)
- [ ] No horizontal overflow
- [ ] Text is readable

#### 4.2 Tablet (768 x 1024)

```
mcp_cursor-ide-browser_browser_resize(width: 768, height: 1024)
mcp_cursor-ide-browser_browser_snapshot()
```

#### 4.3 Desktop (1280 x 800)

```
mcp_cursor-ide-browser_browser_resize(width: 1280, height: 800)
mcp_cursor-ide-browser_browser_snapshot()
```

---

### Step 5: Test Edge Cases

**Based on PM's edge case analysis during planning:**

#### 5.1 Empty States

- Navigate to feature with no data
- Verify empty state message appears
- Verify call-to-action is present (if applicable)

#### 5.2 Loading States

- Trigger data fetch
- Verify loading indicator appears
- Verify it clears when data loads

#### 5.3 Error States

- Trigger an error condition (if possible)
- Verify error message is user-friendly
- Verify recovery path exists

#### 5.4 Form Validation

- Submit with empty required fields
- Verify validation messages appear
- Verify valid submission succeeds

---

### Step 6: Generate Validation Report

**Compile results into structured report:**

```markdown
# Validation Report: [Feature Name]

**Date:** [date]
**Branch:** {project-name}-{version}-{feature}-{model}-{cursor}
**Validated by:** Agent

---

## Automated Tests

| Test Suite | Status | Duration |
|------------|--------|----------|
| tests/[feature]/[milestone].spec.ts | ✅ [N]/[N] passing | [X]s |

---

## Acceptance Criteria Validation

| ID | Criterion | E2E Test | Visual Check | Notes |
|----|-----------|----------|--------------|-------|
| AC1 | Users can log in | ✅ | ✅ | Clean UX |
| AC2 | Invalid credentials show error | ✅ | ✅ | Message is clear |
| AC3 | Protected routes redirect | ✅ | ✅ | Smooth transition |

**Overall Status:** [PASS / NEEDS ATTENTION / FAIL]

---

## Responsive Testing

| Viewport | Status | Notes |
|----------|--------|-------|
| Mobile (390x844) | ✅ | Layout OK |
| Tablet (768x1024) | ✅ | Layout OK |
| Desktop (1280x800) | ✅ | Layout OK |

---

## Edge Cases

| Test | Status | Notes |
|------|--------|-------|
| Empty state | ✅ | Shows "No items yet" message |
| Loading state | ✅ | Spinner appears during fetch |
| Error state | ⚠️ | Error message could be clearer |
| Form validation | ✅ | All fields validate correctly |

---

## Issues Found (if any)

### Issue 1: [Title]
**Criterion:** AC[N]
**Expected:** [What should happen]
**Actual:** [What actually happened]
**Severity:** [Critical / Minor / UX Improvement]

---

## Recommendations

1. [Any issues that need fixing before shipping]
2. [Any UX improvements suggested for future iterations]
```

---

### Step 7: Present Results

**If all PASS (single feature):**
> ✅ **Validation Complete!**
>
> **Automated Tests:** [N]/[N] passing
> **Acceptance Criteria:** [M]/[M] verified
>
> Test yourself at http://localhost:3000/[route]
> When satisfied, use `/ship` to create proposal.

**If all PASS (milestone):**
> ✅ **Milestone [X] Validated!**
>
> **Automated Tests:** [N]/[N] passing
> **Acceptance Criteria:** [M]/[M] verified
>
> Delivered in this milestone:
> - [List of what was built]
>
> Test yourself at http://localhost:3000/[route]
>
> Next: Milestone [Y] - [Name]
> Continue? [Yes / Pause / Adjust]

**If PARTIAL or FAIL:**
> ⚠️ **Issues Found**
>
> **Automated Tests:** [N]/[M] passing
> **Visual Issues:** [list]
>
> Options:
> a) Fix and re-validate
> b) Accept as is
> c) Discuss alternatives

**Last milestone complete:**
> 🎉 **All milestones validated!**
>
> Complete feature:
> - [N] milestones
> - [M] acceptance criteria verified
> - [P] E2E tests passing
>
> Use `/ship` to create proposal with all work.

---

## Browser Tools Reference

| Action | Tool | Example |
|--------|------|---------|
| Navigate | `browser_navigate` | `url: "http://localhost:3000"` |
| Snapshot | `browser_snapshot` | (no params) |
| Click | `browser_click` | `element: "Submit button", ref: "B1"` |
| Type | `browser_type` | `element: "Email input", ref: "I1", text: "test@test.com"` |
| Select | `browser_select_option` | `element: "Status dropdown", ref: "S1", values: ["active"]` |
| Wait | `browser_wait_for` | `text: "Success"` |
| Resize | `browser_resize` | `width: 390, height: 844` |
| Screenshot | `browser_take_screenshot` | `filename: "validation-1.png"` |

---

## Output

- **Automated tests passing** (prerequisite confirmed)
- Validation report with pass/fail for each acceptance criterion
- Evidence of tests at multiple viewports
- List of issues found
- Ready for user testing


