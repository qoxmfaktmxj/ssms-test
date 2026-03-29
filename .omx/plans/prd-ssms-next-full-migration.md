# SSMS Next Full Migration PRD

## Metadata

- Source spec: `.omx/specs/deep-interview-project-status-direction.md`
- Planning mode: `ralplan` consensus, deliberate mode
- Date: 2026-03-29
- Scope type: brownfield expansion from an existing employee-management slice

## Requirements Summary

Migrate the effective scope of `ssms_new` into `ssms-next`, using the existing employee-management implementation as the base slice, and run a real `vibe-grid` pilot on a production-relevant list screen before deciding whether to scale it. The migration explicitly excludes mobile app support, external system integrations, and operational-data auto-migration.

Current evidence shows that the app already has a reusable authenticated shell and a working employee slice, but it is not yet ready to serve as the migration platform for the broader SSMS scope:

- The sidebar already declares the next module families to migrate: HR, customer management, and system management. `src/components/layout/sidebar.tsx:3`
- The authenticated employee page already follows the target stack: auth gate, scoped Prisma, server-loaded first page, client workspace. `src/app/(authenticated)/employees/page.tsx:7`
- The employee workspace already contains the core list-screen behaviors we should reuse: filters, sort, selection, bulk actions, async job polling, and status feedback. `src/app/(authenticated)/employees/employees-workspace.tsx:123`
- The current employee grid is the best `vibe-grid` pilot target because it already encapsulates sortable/list semantics and keyboard selection behavior. `src/components/employees/employee-grid.tsx:7`
- Shared route composition already exists through `createAction`, which centralizes auth, permission checks, input validation, scoped Prisma creation, and route-level audit. `src/lib/create-action.ts:30`
- Multi-tenant write scoping already exists in `createScopedPrisma`, but it also adds automatic audit entries for write operations, so the future plan must avoid double-auditing patterns. `src/lib/scoped-prisma.ts:42`
- Async bulk jobs are not currently production-ready because workers register against `BATCH_*` queue names without creating the queues first. `src/lib/jobs.ts:194`
- The login screen publicly advertises the seeded credential and the seed script hardcodes it, which is unsafe outside a strictly local sandbox. `src/app/login/page.tsx:50`, `prisma/seed.ts:56`
- The Prisma schema already covers much more than the current UI surface: users, approvals, codes, orgs, attendance, companies, visits, out-manage, infrastructure, develop staff, file upload, and bulk jobs. `prisma/schema.prisma:10`, `prisma/schema.prisma:38`, `prisma/schema.prisma:53`, `prisma/schema.prisma:83`, `prisma/schema.prisma:126`, `prisma/schema.prisma:152`, `prisma/schema.prisma:171`, `prisma/schema.prisma:192`, `prisma/schema.prisma:221`, `prisma/schema.prisma:238`, `prisma/schema.prisma:259`, `prisma/schema.prisma:277`, `prisma/schema.prisma:299`

## Acceptance Criteria

1. Foundation blockers are resolved before broad module expansion starts:
   - Startup no longer logs missing `pg-boss` queues.
   - At least one async bulk job path is covered by an end-to-end integration test against a real Postgres-backed queue.
   - Seed password is environment-driven for local/dev use and the login UI no longer displays a default credential.
   - README documents the real local stack: Postgres, Prisma migrate/seed, auth, async jobs, verification commands.
2. `vibe-grid` is piloted on the employee list or an equivalent list-heavy screen with an explicit adopt/reject decision based on parity:
   - filter/sort/select behavior preserved
   - keyboard accessibility preserved
   - bulk-action orchestration still works
   - tests cover the chosen path
3. The following module set is explicitly planned and migrated in waves:
   - `근태`
   - `담당자 현황`
   - `휴가/외출`
   - `고객사`
   - `고객사 방문`
   - `사용자`
   - `조직`
   - `시스템 로그`
   - `승인`
   - `코드/메뉴/퀵메뉴`
   - `인프라`
   - `개발인력`
   - `파일 업로드`
4. Every migrated module meets the module-completion definition:
   - authenticated route exists
   - sidebar navigation is wired
   - server/API handlers use the existing `createAction` and scoped Prisma pattern where applicable
   - base list/detail/create-edit flow is functional for the module's shape
   - tenant scoping and audit behavior are verified
   - dev seed/demo data exists if the module cannot yet use live data
   - automated tests exist at the agreed depth
5. Explicit non-goals remain excluded:
   - mobile app support
   - external system integration
   - operational-data auto-migration

## RALPLAN-DR Summary

### Principles

1. Stabilize the migration platform before widening module count.
2. Reuse the employee slice as the canonical app pattern unless a module proves the pattern insufficient.
3. Prefer wave-based migration over broad parallel build-out to keep scope reviewable and verification credible.
4. Treat `vibe-grid` as a measured pilot, not a stack-wide rewrite mandate.
5. Preserve tenant scoping, audit visibility, and operational reversibility across every migrated module.

### Decision Drivers

1. Reach full `ssms_new` functional scope with the least rework.
2. Remove known runtime and security blockers before scaling the migration surface.
3. Maximize reuse of the existing authenticated/list/action infrastructure to reduce divergence.

### Viable Options

#### Option A: Module-by-module copy migration

- Approach: implement each missing module independently using the current employee slice as a loose reference.
- Pros:
  - fast visible progress
  - minimal up-front refactoring
- Cons:
  - high chance of duplicated list/form logic
  - inconsistent adoption of auth/audit/scoping conventions
  - `vibe-grid` decision gets repeated per module instead of tested once

#### Option B: Platform-first abstraction before any new modules

- Approach: first build a generic CRUD/list framework and adopt `vibe-grid` broadly, then map all modules onto it.
- Pros:
  - strong consistency if the abstraction is correct
  - easier long-term maintenance if the framework holds
- Cons:
  - delays module delivery
  - high risk of overfitting before enough module variety exists
  - can lock the team into a premature grid decision

#### Option C: Stabilize foundations, pilot the grid, then migrate in waves

- Approach: fix runtime blockers and unsafe defaults, run a focused `vibe-grid` pilot on the employee list, then migrate modules in dependency-aware waves while extracting only stable shared primitives.
- Pros:
  - balances delivery and architectural restraint
  - uses real list-screen evidence before scaling `vibe-grid`
  - keeps verification aligned with each wave
- Cons:
  - requires discipline to avoid ad hoc abstractions
  - some duplication may exist until wave 2 primitives settle

### Decision

Choose **Option C**.

### Invalidation Rationale For Rejected Alternatives

- Option A was rejected because it would likely recreate the same list/action/auth boilerplate across many modules, which raises long-term migration cost.
- Option B was rejected because the codebase currently has only one fully implemented slice; extracting a generic platform first would be speculative and high-risk.

### Pre-mortem

1. The team expands modules before fixing async jobs and seeded credentials, and later has to revisit every module to retrofit safe foundations.
2. `vibe-grid` is rolled out broadly from enthusiasm instead of evidence, and critical selection/bulk behaviors regress across multiple screens.
3. Too many modules start in parallel before a stable shared list/form pattern exists, producing inconsistent UX and route structure that slows final convergence.

## Module Inventory And Priority

### Existing implemented baseline

- `직원 목록`
- `직원 bulk 상태 변경 / 삭제 / export`
- `async bulk job polling`
- `인증`
- `공통 authenticated shell`

### Priority matrix

| Priority | Area | Modules | Why now |
| --- | --- | --- | --- |
| P0 | Platform blockers | async bulk queue bootstrap, seed credential hardening, docs/runtime inventory | Required before credible scale-out |
| P1 | List-centric modules | `근태`, `고객사`, `사용자`, `조직`, `시스템 로그` | Highest reuse of employee slice and best wave for shared primitives |
| P2 | Workflow/relationship modules | `휴가/외출`, `고객사 방문`, `담당자 현황`, `승인`, `파일 업로드` | Depend on stable list/detail and auth/audit patterns |
| P3 | Admin/support modules | `코드/메뉴/퀵메뉴`, `인프라`, `개발인력` | Valuable but less foundational to early migration convergence |

## Recommended Roadmap

### Wave 0: Foundation Hardening

Goal: make the current employee slice a safe migration platform.

Implementation steps:

1. Fix queue bootstrap in `src/lib/jobs.ts`:
   - create or ensure `BATCH_UPDATE_STATUS`, `BATCH_DELETE`, and `BATCH_EXPORT` before registering workers
   - fail startup loudly if queue bootstrap fails
   - add startup logging that makes queue readiness observable
2. Add an async-job integration test that drives `createBulkJob()` through queue execution to completion using Postgres-backed pg-boss.
3. Remove public credential hints from `src/app/login/page.tsx` and switch seed password handling in `prisma/seed.ts` to an environment-controlled dev-only default.
4. Replace starter README content with project-specific setup and verification instructions.
5. Record the current migration map from sidebar + schema so future waves do not drift.

Evidence anchors:

- `src/lib/jobs.ts:194`
- `src/app/login/page.tsx:50`
- `prisma/seed.ts:56`
- `src/components/layout/sidebar.tsx:3`

### Wave 1: Grid Pilot And Reusable List Pattern

Goal: decide whether `vibe-grid` is fit for broader use before multiplying list screens.

Implementation steps:

1. Pilot `vibe-grid` on the employee list by replacing or wrapping `src/components/employees/employee-grid.tsx`.
2. Keep the existing orchestration logic in `employees-workspace.tsx` initially; only swap the rendering layer and event bridge.
3. Define parity gates:
   - header sorting
   - row and page selection
   - keyboard selection and navigation
   - copy-ID action
   - bulk action compatibility
4. If the pilot passes, extract a stable list-screen contract for future P1 modules.
5. If the pilot fails, keep the current grid and document the rejection reasons rather than forcing rollout.

Evidence anchors:

- `src/components/employees/employee-grid.tsx:7`
- `src/app/(authenticated)/employees/employees-workspace.tsx:123`
- `src/lib/employee-grid.ts:1`
- `src/test/employees-workspace.test.tsx:97`

### Wave 2: High-Reuse List Modules

Goal: expand the migration with modules that best match the existing slice.

Modules:

- `근태`
- `고객사`
- `사용자`
- `조직`
- `시스템 로그`

Implementation steps:

1. Create authenticated route stubs under `src/app/(authenticated)/...`.
2. Add sidebar links from placeholder to real routes.
3. Implement server actions/API routes using `createAction`.
4. Reuse scoped Prisma and audit patterns consistently.
5. Apply the post-pilot list shell and only module-specific filters/columns.
6. Extend seed data for each module so local verification remains realistic.

Evidence anchors:

- `src/app/(authenticated)/layout.tsx:1`
- `src/components/layout/sidebar.tsx:3`
- `src/lib/create-action.ts:30`
- `src/lib/scoped-prisma.ts:42`

### Wave 3: Workflow And Relationship Modules

Goal: layer in modules that depend on earlier list/detail primitives.

Modules:

- `휴가/외출`
- `고객사 방문`
- `담당자 현황`
- `승인`
- `파일 업로드`

Implementation steps:

1. Define relationship flows and ownership rules per module.
2. Add list views first, then action/detail/edit flows.
3. Reuse bulk/job patterns only where operationally justified; do not assume every workflow needs async bulk.
4. For file upload, keep local/dev upload storage explicit and documented because operational auto-migration is out of scope.

Schema anchors:

- `prisma/schema.prisma:38`
- `prisma/schema.prisma:192`
- `prisma/schema.prisma:208`
- `prisma/schema.prisma:221`
- `prisma/schema.prisma:299`

### Wave 4: Admin And Support Domains

Goal: close the remaining schema-backed migration surface.

Modules:

- `코드`
- `메뉴`
- `퀵메뉴`
- `인프라`
- `개발인력`

Implementation steps:

1. Confirm which of these are internal-admin-only versus day-to-day operational screens.
2. Build them on top of the stabilized admin/list primitives from waves 2 and 3.
3. Avoid over-designing these modules until the higher-traffic modules are already converged.

Schema anchors:

- `prisma/schema.prisma:53`
- `prisma/schema.prisma:68`
- `prisma/schema.prisma:96`
- `prisma/schema.prisma:238`
- `prisma/schema.prisma:259`

## Implementation Conventions

1. Route pattern:
   - page route under `src/app/(authenticated)/<module>/page.tsx`
   - client workspace component for local interaction complexity
2. Server/API pattern:
   - use `createAction` for authenticated JSON routes
   - centralize module schema validation in `src/types`
3. Data pattern:
   - keep tenant scoping inside `createScopedPrisma`
   - audit at one clear layer per operation to avoid duplicates
4. UI pattern:
   - keep authenticated shell, topbar, and sidebar stable
   - standardize list-module shape after the grid pilot

## Risks And Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Async jobs remain unreliable | broad operator distrust in bulk features | make queue bootstrap a wave-0 gate and add queue integration coverage |
| Double-audit behavior creates noisy or misleading logs | weak system-log credibility | define a single audit ownership rule before system-log module rollout |
| `vibe-grid` breaks keyboard/bulk behavior | regression on the most mature screen | pilot only on employee list with parity gates and rollback criteria |
| Too many modules start at once | partial migrations and inconsistency | enforce wave-based sequencing and module completion checklist |
| Auth/role needs expand beyond current simple roleCd checks | security/permission drift | tighten permission model while building `사용자`, `조직`, `승인`, and `시스템 로그` |

## Verification Steps

1. Baseline commands for every wave:
   - `npm run lint`
   - `npm run typecheck`
   - `npm run test`
   - `npm run build`
2. Add wave-specific integration tests for API routes and tenant scoping.
3. Add async-job integration tests for queue-backed flows.
4. For the grid pilot, verify keyboard navigation and selection behavior against the existing test suite before and after the swap.
5. Update seed and README whenever a module becomes locally testable.

## ADR

### Decision

Adopt a deliberate, wave-based migration plan that first hardens the current employee slice, then pilots `vibe-grid`, then migrates the remaining modules in dependency-aware waves.

### Drivers

- Full-scope `ssms_new` migration is the primary goal.
- Existing employee slice already proves the target stack and should be reused.
- Current runtime/security blockers make broad module expansion unsafe until fixed.
- `vibe-grid` must be validated on a real screen before broad adoption.

### Alternatives Considered

- Module-by-module copy migration without shared pattern work
- Platform-first generic abstraction before any further module delivery

### Why Chosen

This option gives the best balance of delivery speed, reuse, and risk control. It also creates an explicit decision point for `vibe-grid` instead of silently forcing a grid rewrite across all modules.

### Consequences

- Early progress will focus on hardening and grid evaluation rather than immediately increasing module count.
- Some shared abstractions will intentionally wait until the second wave confirms they are stable.
- The team must be disciplined about wave boundaries to keep the plan effective.

### Follow-ups

- Build the detailed task breakdown per wave.
- Decide the first two P1 modules after wave-0 closure.
- Capture the `vibe-grid` pilot verdict in docs for downstream modules.

## Available-Agent-Types Roster

Use the current session role catalog rather than repo-local prompt files, because this workspace does not currently contain `.codex/prompts/`.

Recommended roles for follow-up execution:

- `executor`: primary implementation lane for app routes, API handlers, and Prisma-backed modules
- `test-engineer`: test-plan implementation and regression coverage
- `dependency-expert`: `vibe-grid` evaluation, adoption risks, and integration guidance
- `architect`: cross-module shared-pattern review and permission-model decisions
- `critic`: re-plan/review gate after each major wave
- `verifier`: final evidence collection per wave
- `security-reviewer`: auth/seed/permission checks before user/org/approval rollout
- `code-reviewer`: pre-merge review for broad waves

## Follow-up Staffing Guidance

### Ralph path

Recommended when executing sequentially with tight control.

- Lane 1: foundation hardening
  - role: `executor`
  - reasoning: `high`
  - why: queue bootstrap, auth hardening, docs updates are tightly coupled
- Lane 2: grid pilot validation
  - role: `dependency-expert` then `executor`
  - reasoning: `high`
  - why: decide if `vibe-grid` is adoptable before touching multiple modules
- Lane 3: test reinforcement
  - role: `test-engineer`
  - reasoning: `medium`
  - why: expand from UI unit tests into integration coverage
- Lane 4: final proof
  - role: `verifier`
  - reasoning: `high`
  - why: confirm each wave before moving on

### Team path

Recommended when wave 0 is finished and multiple module lanes can run in parallel.

- Lane A: shared app/platform
  - role: `architect` + `executor`
  - reasoning: `high`
- Lane B: list-screen migrations
  - role: `executor`
  - reasoning: `high`
- Lane C: auth/permission/system modules
  - role: `security-reviewer` + `executor`
  - reasoning: `medium` to `high`
- Lane D: verification and regression
  - role: `test-engineer` + `verifier`
  - reasoning: `medium` / `high`

## Launch Hints

- Ralph handoff:
  - `$ralph C:\\Users\\sp20171217yw\\Desktop\\Devdev\\ssms-test\\.omx\\plans\\prd-ssms-next-full-migration.md`
- Team handoff:
  - `$team C:\\Users\\sp20171217yw\\Desktop\\Devdev\\ssms-test\\.omx\\plans\\prd-ssms-next-full-migration.md`
  - `omx team "C:\\Users\\sp20171217yw\\Desktop\\Devdev\\ssms-test\\.omx\\plans\\prd-ssms-next-full-migration.md"`

## Team Verification Path

Before a team wave shuts down, it should prove:

1. module routes exist and are navigable from the sidebar where applicable
2. auth and tenant scoping are enforced
3. CRUD/list/workflow acceptance criteria pass
4. lint/typecheck/test/build are green for the changed slice
5. README/seed/test docs stay aligned with what shipped in the wave

After a team wave, Ralph or a final verifier pass should confirm:

1. no unresolved blocker remains from the prior wave
2. the wave did not regress the employee baseline
3. the next wave preconditions are satisfied

## Consensus Changelog

- Planner draft chose a wave-based migration strategy centered on the employee slice.
- Architect antithesis forced an explicit rejection of both copy-paste migration and premature platform-first abstraction.
- Critic required stronger acceptance criteria for the `vibe-grid` pilot, an explicit module completion definition, and a concrete staffing/verification handoff.
