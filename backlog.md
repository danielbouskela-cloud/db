# Project Backlog

## Status Legend
- 🔴 **Blocked** - Cannot proceed without external dependency
- 🟡 **In Progress** - Currently being worked on
- 🟢 **Ready** - Ready to start
- ⚪ **Pending** - Not yet started

---

## 🔴 E2E Tests Not Working in CI

**Status:** 🔴 Blocked  
**Priority:** High  
**Type:** Bug Fix / Infrastructure

### Description
E2E tests are failing in the GitHub Actions CI pipeline. Need to investigate and fix the test execution environment.

### Acceptance Criteria
- [ ] E2E tests run successfully in CI pipeline
- [ ] Test reports are generated and uploaded correctly
- [ ] Test failures provide clear error messages
- [ ] CI pipeline completes within timeout limits

### Investigation Areas
- Supabase local instance setup in CI
- Playwright browser installation and dependencies
- Environment variables configuration
- Next.js dev server startup timing
- Test isolation and cleanup

### Related Files
- `.github/workflows/pr-pipeline.yml` (lines 77-200)
- `playwright.config.ts`
- `tests/example.spec.ts`

### Notes
- Current CI workflow starts Supabase services and runs Playwright tests
- May need to adjust timing, dependencies, or test configuration

---

## 🟢 Break Down Plan / Build / Test

**Status:** 🟢 Ready  
**Priority:** Medium  
**Type:** Process Improvement

### Description
Break down the current monolithic plan/build/test workflow into more granular, manageable steps. This will improve clarity, parallelization, and debugging.

### Acceptance Criteria
- [ ] Plan phase clearly defined with deliverables
- [ ] Build phase broken into discrete steps
- [ ] Test phase separated into unit/integration/E2E
- [ ] Each phase has clear entry/exit criteria
- [ ] Documentation updated to reflect new workflow

### Tasks
- [ ] Document current workflow (plan/build/test phases)
- [ ] Identify bottlenecks and dependencies
- [ ] Design granular breakdown structure
- [ ] Update workflow documentation
- [ ] Update CI/CD pipeline if needed

### Related Files
- `.cursor/commands/build-execute.md`
- `.cursor/commands/build-validate.md`
- `.github/workflows/pr-pipeline.yml`

---

## 🟡 Connect with Cayena's APIs

**Status:** 🟡 In Progress (Discovery Phase)  
**Priority:** High  
**Type:** Integration

### Description
Integrate with Cayena's APIs. First need to discover which APIs are available and determine the appropriate integration approach.

### Acceptance Criteria
- [ ] Cayena API documentation reviewed
- [ ] Appropriate API endpoints identified
- [ ] Authentication method determined
- [ ] Integration approach documented
- [ ] API client implementation created
- [ ] Error handling and retry logic implemented
- [ ] Integration tests written

### Discovery Tasks
- [ ] Research Cayena API documentation
- [ ] Identify available endpoints
- [ ] Determine authentication requirements (API keys, OAuth, etc.)
- [ ] Understand rate limits and quotas
- [ ] Identify data models and schemas
- [ ] Determine integration pattern (REST, GraphQL, Webhooks, etc.)

### Implementation Tasks (After Discovery)
- [ ] Create API client wrapper
- [ ] Add environment variables for API credentials
- [ ] Implement error handling
- [ ] Add logging and monitoring
- [ ] Write integration tests
- [ ] Update documentation

### Related Files
- `src/lib/` (for API client utilities)
- `.env.example` (for API key configuration)
- `src/app/api/` (for API route handlers if needed)

---

## 🟢 Multi-App Directory Config

**Status:** 🟢 Ready  
**Priority:** Medium  
**Type:** Infrastructure / Configuration

### Description
Set up configuration for multi-app directory structure. This will require specific branch rules for both Supabase and Vercel to handle multiple applications within the same repository.

### Acceptance Criteria
- [ ] Multi-app directory structure documented
- [ ] Supabase branch configuration rules defined
- [ ] Vercel branch configuration rules defined
- [ ] GitHub Actions workflows updated for multi-app support
- [ ] Environment variable management strategy defined
- [ ] Deployment strategy documented

### Tasks
- [ ] Design multi-app directory structure
- [ ] Research Supabase branch configuration options
- [ ] Research Vercel branch/project configuration
- [ ] Create branch naming conventions
- [ ] Update Supabase config for multi-app support
- [ ] Update Vercel configuration
- [ ] Update CI/CD workflows
- [ ] Document deployment process

### Considerations
- Supabase: May need separate projects or branch-based migrations
- Vercel: May need separate projects or monorepo configuration
- Environment variables: Per-app vs shared
- Database migrations: Per-app isolation
- Build processes: Per-app builds

### Related Files
- `supabase/config.toml`
- `.github/workflows/pr-pipeline.yml`
- `vercel.json` (if exists)
- `package.json` (build scripts)

---

## 🟢 Automate Clean-Up Command

**Status:** 🟢 Ready  
**Priority:** Medium  
**Type:** Automation / Developer Experience

### Description
Make the clean-up command (`.cursor/commands/clean-up.md`) more automated by reducing manual steps and automating file categorization, decision-making, and execution.

### Acceptance Criteria
- [ ] Automated file categorization (app-specific vs infrastructure)
- [ ] Automated detection of file patterns and types
- [ ] Reduced manual intervention for common cases
- [ ] Interactive prompts only when needed
- [ ] Automated execution of approved actions
- [ ] Better error handling and rollback capabilities
- [ ] Script or tool implementation (TypeScript/Node.js)

### Tasks
- [ ] Create automated file categorization logic
- [ ] Implement pattern matching for file types
- [ ] Build interactive CLI tool or script
- [ ] Add automated diff generation and display
- [ ] Implement safe execution with confirmation prompts
- [ ] Add rollback mechanism for mistakes
- [ ] Create dry-run mode for testing
- [ ] Update documentation with automation details

### Automation Opportunities
- **File Categorization**: Use glob patterns and file path analysis to auto-categorize
- **Diff Generation**: Automatically generate and display diffs for infrastructure files
- **Batch Operations**: Allow batch approval/rejection of similar file types
- **Smart Defaults**: Suggest actions based on file patterns and content
- **Validation**: Pre-validate git state before operations
- **Progress Tracking**: Show progress during bulk operations

### Implementation Approach
- Option 1: Create TypeScript script (`scripts/clean-up.ts`) that can be invoked
- Option 2: Enhance existing command documentation with automation steps
- Option 3: Create interactive CLI tool using libraries like `inquirer` or `commander`

### Related Files
- `.cursor/commands/clean-up.md` (current manual process)
- `scripts/` (for new automation script)
- `package.json` (for new npm script command)

### Notes
- Current process requires manual file review and decision-making
- Automation should preserve safety checks and user control
- Consider creating a `npm run clean-up` command for easy access

---

## 🟢 Performance Measurement & Interaction Tracking

**Status:** 🟢 Ready  
**Priority:** Medium  
**Type:** Analytics / Observability

### Description
Implement a system to measure and track the performance of AI agent runs. This includes tracking code generation metrics, interaction timing, and creating timelines of user-agent interactions for analysis and optimization.

### Acceptance Criteria
- [ ] Lines of code metrics tracked per run/session
- [ ] Interaction recorder captures each user prompt with timestamp
- [ ] Response time tracking for each interaction
- [ ] Timeline visualization of interactions
- [ ] Session-level metrics aggregation
- [ ] Export capabilities for analysis (JSON, CSV)
- [ ] Dashboard or report generation

### Metrics to Track

#### Code Generation Metrics
- [ ] Lines of code added per interaction
- [ ] Lines of code modified per interaction
- [ ] Lines of code deleted per interaction
- [ ] Files created/modified/deleted count
- [ ] Total code changes per session

#### Interaction Metrics
- [ ] User prompt timestamp
- [ ] Agent response timestamp
- [ ] Total interaction duration
- [ ] Tool calls count per interaction
- [ ] Token usage (if available)
- [ ] Error rate per interaction

#### Session Metrics
- [ ] Session start/end time
- [ ] Total interactions per session
- [ ] Total code changes per session
- [ ] Average response time
- [ ] Success/failure rate

### Implementation Tasks
- [ ] Design data model for interaction tracking
- [ ] Create interaction recorder middleware/hook
- [ ] Implement timestamp tracking for prompts/responses
- [ ] Add code diff analysis (lines added/modified/deleted)
- [ ] Build timeline visualization component
- [ ] Create metrics aggregation logic
- [ ] Implement data storage (file-based or database)
- [ ] Build export functionality (JSON/CSV)
- [ ] Create dashboard/report viewer
- [ ] Add session management

### Implementation Approaches

#### Option 1: Cursor Extension/Plugin
- Hook into Cursor's API if available
- Track interactions at the IDE level
- Pros: Most accurate, captures all interactions
- Cons: May require Cursor API access

#### Option 2: Script-Based Tracking
- Create wrapper script that logs interactions
- Track git diffs before/after interactions
- Pros: Works with any setup
- Cons: Less granular, requires manual invocation

#### Option 3: Agent-Side Tracking
- Add tracking code within agent responses
- Log interactions to file/database
- Pros: Easy to implement
- Cons: Only tracks agent-aware interactions

#### Option 4: Hybrid Approach
- Combine git diff analysis with interaction logging
- Use file watchers for code changes
- Pros: Comprehensive coverage
- Cons: More complex implementation

### Data Storage Options
- **File-based**: JSON files per session in `.cursor/metrics/`
- **Database**: SQLite or Supabase table for metrics
- **In-memory**: For real-time dashboards

### Timeline Visualization Ideas
- Gantt-style timeline showing interaction duration
- Code change heatmap over time
- Interaction flow diagram
- Performance trends chart

### Related Files
- `scripts/` (for tracking scripts)
- `.cursor/metrics/` (for metrics storage - to be created)
- `src/lib/analytics.ts` (may extend existing analytics)
- `package.json` (for tracking dependencies)

### Notes
- Consider privacy: ensure no sensitive code/prompts are logged
- Make tracking opt-in or configurable
- Consider performance impact of tracking overhead
- May integrate with existing analytics system (`src/lib/analytics.ts`)
- Useful for understanding agent efficiency and identifying bottlenecks

---

## Notes

- Items are ordered by priority and status
- Each item should be broken down into smaller tasks before implementation
- Dependencies between items should be considered when prioritizing
- Regular backlog grooming recommended to update statuses and priorities

