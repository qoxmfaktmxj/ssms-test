## Metadata

- Profile: standard
- Rounds: 4
- Final ambiguity: 0.12
- Threshold: 0.20
- Context type: brownfield
- Context snapshot: `C:\Users\sp20171217yw\Desktop\Devdev\ssms-test\.omx\context\project-status-direction-20260329T063048Z.md`
- Transcript: `C:\Users\sp20171217yw\Desktop\Devdev\ssms-test\.omx\interviews\project-status-direction-20260329T083732Z.md`

## Clarity Breakdown

| Dimension | Score | Notes |
| --- | --- | --- |
| Intent | 0.95 | 목표는 `ssms_new`의 실질적 전체 이관이다. |
| Outcome | 0.92 | 필요한 산출물은 이관 우선순위와 향후 진행 방향이다. |
| Scope | 0.95 | 메뉴 후보 + 스키마 후보 전반을 포함한다. |
| Constraints | 0.70 | 제외 범위는 명확하지만 일정/인력 제약은 아직 명시되지 않았다. |
| Success Criteria | 0.82 | 모듈 이관과 vibe-grid 검증이 성공 조건의 핵심이다. |
| Context | 0.90 | 현재 코드베이스 상태와 검증 근거가 충분하다. |

## Intent

기존 `ssms_new` 앱을 `ssms-next`로 완전 이관하고, 그 과정에서 `vibe-grid`를 실제 적용 가능한지 검증한다.

## Desired Outcome

- 현재 코드베이스가 어디까지 와 있는지 근거 기반으로 정리한다.
- 어떤 모듈을 어떤 순서로 이관해야 하는지 방향을 세운다.
- 현재 구현/운영 리스크를 먼저 정리할지, 새 모듈을 먼저 넓힐지의 기준을 정한다.

## In Scope

### 이미 구현된 기반

- 인증
- 멀티테넌시 스코프
- 직원 목록
- bulk update / delete / export
- async bulk job polling
- 감사 로그

### 메뉴상 추가 이관 대상

- 근태
- 담당자 현황
- 휴가/외출
- 고객사
- 고객사 방문
- 사용자
- 조직
- 시스템 로그

### 스키마상 추가 이관 대상

- 승인
- 코드
- 메뉴
- 퀵메뉴
- 인프라
- 개발인력
- 파일 업로드

### 기술 검증 과제

- `vibe-grid`를 최소 한 개 이상의 핵심 목록형 화면에 적용해 적합성 검증

## Out of Scope / Non-goals

- 모바일 앱 대응
- 외부 시스템 연동
- 운영 데이터 자동 이전

## Decision Boundaries

- 구현 순서와 내부 로드맵은 OMX가 자율 결정 가능
- `vibe-grid` 파일럿 대상 선정도 OMX가 자율 결정 가능
- 구조 개선과 운영 안정화 선행 여부도 OMX가 자율 판단 가능

## Constraints

- deep-interview 단계에서는 직접 구현으로 넘어가지 않는다.
- 현재 저장소는 브라운필드이며, 직원 도메인 vertical slice는 이미 작동 중이다.
- `lint`, `typecheck`, `test`, `build`, `prisma migrate status`는 통과했지만 실제 운영 리스크는 별도로 존재한다.

## Testable Acceptance Criteria

- 이관 범위가 `직원`에 한정되지 않고 지정된 메뉴/스키마 도메인을 포함하는 것으로 명시되어야 한다.
- 우선순위 제안은 `ssms_new 완전 이관` 목표와 모순되지 않아야 한다.
- `vibe-grid`는 단순 언급이 아니라 구체적인 파일럿 대상과 평가 포인트가 포함되어야 한다.
- 비목표로 지정된 `모바일 앱`, `외부 연동`, `운영 데이터 자동 이전`은 계획에서 제외되어야 한다.

## Assumptions Exposed + Resolutions

- 가정: 프로젝트 목표가 직원 도메인 MVP 고도화일 수 있다.
  - 해소: 실제 목표는 `ssms_new`의 전체 이관으로 확정됐다.
- 가정: 사이드바 placeholder는 단순 UI 목업일 수 있다.
  - 해소: 사용자가 해당 메뉴 모듈들을 실제 이관 범위로 명시했다.
- 가정: 일부 기술 부채는 후순위일 수 있다.
  - 해소: async bulk queue 장애와 고정 시드 계정 노출은 이관 전 우선 정리 대상이다.

## Technical Context Findings

- 현재 제품 표면은 로그인 + 직원 목록 중심이다.
- Prisma 스키마는 더 넓은 SSMS 도메인을 이미 담고 있다.
- `pg-boss` async bulk worker는 현재 실런타임에서 queue 미생성 문제로 고장난 상태다.
- 로그인 화면과 seed가 고정 자격 증명을 노출한다.
- README는 아직 기본 Next 템플릿이라 운영/개발 온보딩 문서가 부족하다.

## Recommended Direction

### Phase 1: 기반 안정화

- async bulk queue bootstrap 복구
- 시드 자격 증명 노출 제거 및 로컬 전용화
- README 및 운영/실행 문서 현실화

### Phase 2: 목록형 도메인 확장

- `근태`, `고객사`, `사용자`, `조직`, `시스템 로그`처럼 표/검색/선택 패턴이 강한 화면부터 확장
- 이 단계에서 `vibe-grid`를 직원 목록 또는 가장 유사한 신규 목록형 모듈에 파일럿 적용

### Phase 3: 관계형 업무 모듈 확장

- `고객사 방문`, `휴가/외출`, `담당자 현황`, `승인`, `파일 업로드`

### Phase 4: 남은 스키마 기반 모듈 정리

- `코드/메뉴/퀵메뉴`, `인프라`, `개발인력`

## Full / Condensed Transcript

- 목표: `ssms_new` 완전 이관 + `vibe-grid` 테스트
- 포함 모듈: `근태`, `담당자 현황`, `휴가/외출`, `고객사`, `고객사 방문`, `사용자`, `조직`, `시스템 로그`, `승인`, `코드/메뉴/퀵메뉴`, `인프라`, `개발인력`, `파일 업로드`
- 제외: `모바일 앱 대응`, `외부 시스템 연동`, `운영 데이터 자동 이전`
- 자율 결정 범위: 모두 자율 결정 가능
