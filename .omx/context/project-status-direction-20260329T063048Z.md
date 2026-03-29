## Task Statement

현재 프로젝트 상태를 분석하고, 앞으로 어떤 방향으로 진행하는 것이 좋은지 정리한다.

## Desired Outcome

- 현재 구현 범위를 근거 기반으로 요약한다.
- 기술적 강점과 제품/운영 관점의 공백을 구분한다.
- 다음 단계 우선순위를 제안할 수 있는 수준까지 방향성을 좁힌다.

## Stated Solution

- 사용자가 `$deep-interview`를 명시적으로 호출했다.
- 즉시 구현보다 먼저 현재 상태를 구조적으로 진단하고, 필요한 경우 한 번에 하나씩 질문하며 방향을 명확히 한다.

## Probable Intent Hypothesis

- 이 저장소가 "어느 단계까지 만들어졌는지"를 파악하고 싶다.
- 단순 코드 리뷰보다, 다음으로 무엇을 해야 하는지에 대한 제품/기술 로드맵 힌트가 필요하다.
- 실행 전에 방향 오류를 줄이고 싶다.

## Known Facts / Evidence

- 브라운필드 Next.js 15 + React 19 + Prisma + NextAuth + pg-boss 기반 앱이다.
- 루트 랜딩 페이지는 "Phase 0 infrastructure is ready"라고 명시하며 인증 후 직원 기반 페이지로 진입하도록 안내한다.
- 인증, 직원 목록, 검색/정렬/선택, bulk status update/delete/export, async job polling이 구현되어 있다.
- Prisma 스키마는 Employee 외에도 User, Attendance, Company, Infrastructure, DevelopStaff 등 다수 도메인 모델을 포함한다.
- `server.ts`에서 앱 부팅 시 `initializeJobs()`를 호출해 job worker를 함께 기동한다.
- README는 아직 기본 Next.js 템플릿 문서라서 실제 프로젝트 설명과 다르다.
- 검증 결과: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` 모두 성공했다.
- 테스트는 49개가 통과했고, employee workspace와 핵심 lib 로직이 포함되어 있다.
- Prisma migrate status 기준 데이터베이스 스키마는 up to date이다.
- 마이그레이션 폴더에는 짧은 시간에 생성된 `init`/index 관련 마이그레이션이 여러 개 있어 정리 필요성이 보인다.
- 동기 bulk update 경로는 scoped prisma의 자동 audit와 route 레벨 explicit audit가 함께 있어 감사 로그 전략이 중복될 가능성이 있다.
- 셸 출력에서는 일부 한글이 깨져 보였지만, `Select-String` 기준 소스 텍스트 자체는 정상으로 확인되었다.

## Constraints

- 현재 턴은 deep-interview 요구사항 모드이므로 직접 구현으로 넘어가지 않는다.
- 사용자 목표(예: MVP 출시, SSMS 기능 이관, 내부 운영툴 안정화, 설계 정리)가 아직 명시되지 않았다.
- 의존성 추가 없이 현 상태를 해석해야 한다.

## Unknowns / Open Questions

- 이 프로젝트의 1차 목표가 무엇인가: 레거시 SSMS 마이그레이션, 내부 운영용 MVP, 데모, 또는 기반 아키텍처 검증?
- 다음 단계의 시간축은 무엇인가: 이번 주 액션, 다음 스프린트, 중기 로드맵?
- 현재 우선순위가 기능 확장인지, 안정화인지, 운영 준비인지?
- 어떤 부분이 명시적 비목표(non-goal)인지?

## Decision-Boundary Unknowns

- OMX가 다음 단계 제안에서 제품 우선순위를 얼마나 자율적으로 정해도 되는지 불명확하다.
- 기능 확장 vs 품질 안정화 vs 운영 문서화 중 무엇을 먼저 둘지 사용자 경계가 필요하다.

## Likely Codebase Touchpoints

- `C:\Users\sp20171217yw\Desktop\Devdev\ssms-test\ssms-next\src\app\(authenticated)\employees\employees-workspace.tsx`
- `C:\Users\sp20171217yw\Desktop\Devdev\ssms-test\ssms-next\src\lib\employees.ts`
- `C:\Users\sp20171217yw\Desktop\Devdev\ssms-test\ssms-next\src\lib\jobs.ts`
- `C:\Users\sp20171217yw\Desktop\Devdev\ssms-test\ssms-next\src\lib\scoped-prisma.ts`
- `C:\Users\sp20171217yw\Desktop\Devdev\ssms-test\ssms-next\prisma\schema.prisma`
- `C:\Users\sp20171217yw\Desktop\Devdev\ssms-test\ssms-next\README.md`
