# SSMS Next Full Migration Test Specification

## Scope

This test specification covers wave-0 hardening, the `vibe-grid` pilot, and the subsequent migration waves defined in:

- `.omx/plans/prd-ssms-next-full-migration.md`

The scope explicitly excludes mobile app support, external system integration, and operational-data auto-migration.

## Test Objectives

1. Prove the current employee slice remains stable while becoming the migration foundation.
2. Prove async bulk jobs work in a live queue, not just in mocked UI tests.
3. Prove `vibe-grid` either preserves required behavior or is rejected with evidence before wider rollout.
4. Prove every migrated module preserves auth, tenant scoping, and audit correctness.

## Quality Gates

### Global gate for each wave

- `npm run lint` passes
- `npm run typecheck` passes
- `npm run test` passes
- `npm run build` passes
- no known startup error remains in the target wave

### Wave progression gate

Do not start the next wave until:

- the current wave acceptance criteria are met
- tests added for this wave are passing
- regressions on the employee baseline are ruled out
- docs/seed/runtime assumptions are updated

## Expanded Test Plan

### Unit

Focus: deterministic logic with low setup cost.

Add or extend unit coverage for:

- selection/range helpers in `src/lib/employee-grid.ts`
- module-specific query builders and filter serializers
- module-specific type/schema validation in `src/types`
- any extracted list-module adapters created after the `vibe-grid` pilot
- permission and route-input normalization helpers

Existing evidence:

- `src/lib/employee-grid.ts` already has dedicated tests
- `src/test/employees-workspace.test.tsx` already covers keyboard and selection behaviors

### Integration

Focus: route handlers, Prisma behavior, auth/scoping, async jobs, and auditing.

Required integration suites:

1. **Queue bootstrap**
   - start `initializeJobs()`
   - assert queues exist before workers subscribe
   - assert startup fails loudly if queue creation fails
2. **Async bulk job lifecycle**
   - enqueue a real bulk update or export via `createBulkJob()`
   - wait for worker completion
   - assert `BulkJob.status`, result payload, and audit trail
3. **Scoped Prisma integrity**
   - assert reads/writes are constrained by `enterCd`
   - assert write operations stamp `enterCd`
   - assert audit behavior is not duplicated beyond the chosen ownership rule
4. **Route action behavior**
   - auth required
   - permission checks for privileged modules
   - validation errors returned consistently from `createAction`
5. **Module integration template for every new module**
   - list fetch
   - create or update flow
   - tenant isolation
   - audit/system-log side effects

### E2E

Focus: real user flows across the authenticated shell.

Required e2e coverage by milestone:

#### Wave 0

- login succeeds with local configured seed credentials
- login does not show default credential hints in UI
- employee page loads after auth
- async bulk action can be triggered and observed to completion

#### Wave 1 (`vibe-grid` pilot)

- employee list sorting works
- row selection works by click and keyboard
- bulk actions still operate with the pilot grid
- any copy-ID or toolbar interactions still work

#### Waves 2-4

For every migrated module:

- navigate from sidebar to the module
- load list screen
- apply one filter or sort
- perform one create/update/workflow action
- validate success feedback
- confirm auth guard on direct URL access

Note:

- The current workspace hit Playwright launch issues during exploratory browser automation, so browser-based e2e should be added after the local browser runner is stabilized.

### Observability

Focus: runtime trust during migration.

Required observability checks:

- startup logs indicate queue bootstrap success/failure explicitly
- async job failures are visible in logs and persisted on `BulkJob.error`
- audit/system-log records exist for privileged mutations
- module rollout checklists record seed/docs/test state

## Wave-Specific Test Matrix

| Wave | Required proof |
| --- | --- |
| Wave 0 | queue integration test, auth/seed hardening test, README verification checklist |
| Wave 1 | employee list parity suite before/after `vibe-grid`, adopt/reject decision note |
| Wave 2 | list-module integration template for `근태`, `고객사`, `사용자`, `조직`, `시스템 로그` |
| Wave 3 | workflow integration tests for `휴가/외출`, `고객사 방문`, `담당자 현황`, `승인`, `파일 업로드` |
| Wave 4 | admin/support module CRUD and authorization coverage |

## Module Completion Test Template

Every migrated module should satisfy this checklist:

1. Route renders under authenticated layout.
2. Sidebar navigation resolves to the module.
3. Server/API handler validates input and rejects unauthorized access.
4. Tenant scoping prevents cross-enterprise reads/writes.
5. At least one successful mutation or workflow path is tested.
6. Audit/system log behavior is asserted when the module mutates state.
7. Local seed/demo data supports manual verification.

## Recommended Test File Placement

- UI and interaction tests: `src/test/<module>-workspace.test.tsx`
- shared logic tests: `src/lib/<module>.test.ts`
- route/integration tests:
  - either colocated under `src/app/api/...`
  - or under a dedicated `src/test/integration/` tree if integration coverage grows
- queue/bootstrap tests:
  - `src/lib/jobs.integration.test.ts`
  - `src/lib/jobs.bootstrap.test.ts`

## Failure Exit Criteria

Stop the current wave and re-plan if any of the following occur:

- async queue reliability cannot be proven in integration tests
- `vibe-grid` fails parity on selection, sorting, or bulk orchestration
- tenant scoping fails for any new module
- audit/system log behavior becomes ambiguous or duplicated

## Verification Commands

Baseline:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Database/runtime:

```bash
npx prisma migrate status
npm run db:seed
```

## Test-Spec Changelog

- Added deliberate-mode coverage for queue bootstrap and async lifecycle proof.
- Added explicit `vibe-grid` parity gates rather than treating the pilot as a generic UI refactor.
- Added module completion template to keep migration quality consistent across all waves.
