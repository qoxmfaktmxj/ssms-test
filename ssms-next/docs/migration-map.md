# SSMS Next Migration Map

This document records the migration surface that `ssms-next` is expected to cover so the wave plan does not drift while modules are implemented.

## Current Implemented Baseline

| Status | Area | Notes |
| --- | --- | --- |
| Implemented | 인증 | Credential login via NextAuth |
| Implemented | 직원 목록 | Server-rendered entry page plus client workspace |
| Implemented | 직원 bulk 작업 | Sync + async status update/delete/export |
| Implemented | Async jobs | `pg-boss` worker bootstrap and job polling |
| Implemented | Authenticated shell | Topbar + sidebar + tenant-scoped route shell |

## Sidebar-Declared Modules

These are already represented in the product navigation and should become real routes instead of placeholders.

| Area | Modules |
| --- | --- |
| 인사관리 | 직원 목록, 근태 관리, 담당자 현황, 휴가 / 외출 관리 |
| 고객관리 | 고객사 관리, 고객사 방문 |
| 시스템 | 사용자 관리, 조직 관리, 시스템 로그 |

Source: `src/components/layout/sidebar.tsx`

## Schema-Declared Domains Without Full UI Yet

These models already exist in Prisma and should be treated as migration candidates.

| Domain | Prisma model |
| --- | --- |
| 사용자 승인 | `UserApproval` |
| 메뉴/코드 | `Menu`, `Code`, `QuickMenu` |
| 조직 | `Organization` |
| 근태 | `Attendance` |
| 고객사/방문/담당자 | `Company`, `CompanyVisit`, `ManagerMapping` |
| 휴가/외출 | `OutManage` |
| 인프라 | `Infrastructure` |
| 개발인력 | `DevelopStaff` |
| 비동기 작업 | `BulkJob` |
| 파일 업로드 | `FileUpload` |

Source: `prisma/schema.prisma`

## Wave Mapping

| Wave | Goal | Modules |
| --- | --- | --- |
| Wave 0 | Foundation hardening | async job bootstrap, seed/login hardening, docs, migration inventory |
| Wave 1 | Grid pilot | employee list + `vibe-grid` parity evaluation |
| Wave 2 | High-reuse list modules | 근태, 고객사, 사용자, 조직, 시스템 로그 |
| Wave 3 | Workflow modules | 휴가/외출, 고객사 방문, 담당자 현황, 승인, 파일 업로드 |
| Wave 4 | Admin/support modules | 코드, 메뉴, 퀵메뉴, 인프라, 개발인력 |

## Explicit Non-goals

- 모바일 앱 대응
- 외부 시스템 연동
- 운영 데이터 자동 이전
