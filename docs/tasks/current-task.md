# Codex Task

이 문서는 현재 활성 작업을 기록하는 작업 슬롯이다. 새 작업이 시작되면 이 문서를 갱신하고, 완료되면 마지막 완료 마일스톤을 남긴다.

## 현재 상태

- 현재 이 문서 기준으로 별도의 신규 활성 작업은 고정되어 있지 않다.
- 최근 완료된 주요 마일스톤은 아래와 같다.
  - 대시보드 구독 취소 확인 다이얼로그 및 취소 예약 흐름 구현
  - 빌링키 발급 후 첫 결제 자동 실행 흐름 구현
  - 오늘 결제 대상 빌링키 일괄 결제 함수 구현
  - 결제 시도 상태 추적 구현
  - 결제 성공 후 노트 권한 개방
  - 라우트 보호 강화
  - 무료 사용자와 결제 완료 사용자 계정으로 실제 보호 정책 검증
  - 테스트 데이터와 문서 정리
  - 문서 구조를 `docs/` 중심으로 재정리
  - `README.md` 기반 작업 모드 분기 구조 정리
  - 상황별 문서 읽기 체크리스트와 자동 표시 규칙 정리

## 현재 작업 목표

- 대시보드 페이지에서 구독 취소 버튼을 누를 때 확인 다이얼로그를 띄운다.
- 사용자가 취소를 확정하면 Toss 빌링키를 삭제하고 `cancel_at_period_end` 기준의 취소 예약을 저장한다.
- 취소 후에도 다음 결제일 전까지는 유료 노트 권한이 유지되고, 기간이 지나면 무료 접근으로 해석되도록 정리한다.

## 구현 범위

- 대시보드 구독 관리 UI 및 취소 확인 다이얼로그 구현
- 구독 취소 예약 유스케이스 및 서버 액션 구현
- Toss 빌링키 삭제 게이트웨이 구현
- 구독 저장소와 워크스페이스 접근 해석 로직 보강
- 단위 테스트, 빌드, Playwright 검증

## 관련 레이어 또는 파일

- `app/(protected)/dashboard`
- `core/application/use-cases`
- `core/application/ports`
- `core/infrastructure/repositories`
- `core/domain/policies`
- `__tests__`

## 검증 계획

- 취소 예약 후 권한 유지/만료 해석 규칙 테스트
- 빌링키 삭제와 취소 예약 유스케이스 테스트
- `npm run test:run`
- `npm run build`
- `npx playwright test`

## 완료 조건

- 대시보드에서 구독 취소 버튼을 누르면 확인 다이얼로그가 열린다.
- 취소 확정 시 Toss 빌링키가 삭제되고 구독이 `cancel_at_period_end` 상태로 예약된다.
- 취소 직후에도 다음 결제일 전까지는 대시보드와 노트 권한이 유지된다.
- 다음 결제일이 지나면 유료 접근은 종료되고 결제 페이지로 다시 유도된다.

## 새 작업을 시작할 때 갱신할 항목

1. 현재 작업 목표
2. 구현 범위
3. 관련 레이어 또는 파일
4. 검증 계획
5. 완료 조건

## 최근 완료 마일스톤 메모

- 대시보드에 구독 취소 확인 다이얼로그를 추가했고, 확정 시 서버 액션을 통해 실제 취소 예약이 실행되도록 연결했다.
- Toss `DELETE /v1/billing/{billingKey}` 호출을 추가해 취소 시 기존 빌링키를 삭제하도록 정리했다.
- `subscriptions.cancel_at_period_end`를 저장하면서 `provider_subscription_id`와 메타데이터의 빌링키를 비워 다음 자동결제가 막히도록 정리했다.
- 워크스페이스 접근 시 `cancel_at_period_end`와 `current_period_end`를 읽어 결제 기간이 끝나기 전까지는 유료 플랜 권한을 유지하고, 만료 후에는 `free`처럼 해석되도록 정리했다.
- 구독 취소 관련 단위 테스트를 추가했고, 전체 `npm run test:run`, `npm run build`, `npx playwright test`를 통과했다.
- `chargeBillingKeysDueToday()` 함수로 오늘 결제 대상 빌링키를 일괄 조회하고 순차 결제할 수 있도록 정리했다.
- 결제 페이지를 Toss 일반 결제창이 아니라 빌링 등록창 기준으로 전환하고, `authKey`로 빌링키 발급 후 첫 결제를 즉시 실행하도록 연결했다.
- 첫 결제 성공 시 `subscriptions`에 빌링키와 customerKey, 결제 주기 정보, 첫 인보이스 기록이 함께 저장되도록 정리했다.
- 빌링키 자동결제는 `subscriptions`의 주기 정보와 메타데이터를 읽어 `billing_invoices`와 구독 기간을 갱신하도록 구현했다.
- 백그라운드 작업용 Supabase service role 클라이언트를 추가했다.
- 빌링키 발급 후 첫 결제 유스케이스 단위 테스트를 추가했고, 전체 `npm run test:run`과 `npm run build`를 통과했다.
- 무료 사용자는 `/dashboard`, `/notes/[noteId]` 접근 시 `/payment?required=notes`로 유도되도록 정리했다.
- 결제 완료 사용자는 `/payment` 접근 시 `/dashboard`로 우회되도록 정리했다.
- 비로그인 사용자는 보호 라우트 접근 시 `/auth?next=...`로 리다이렉트되도록 정리했다.
- 루트 README는 이제 작업 모드 선택 허브 역할을 한다.
- 사람용 운영 문서는 `docs/` 아래로 이동했다.
- 모드 문서는 아래 두 개를 기준으로 사용한다.
  - `orchestrator-worker.md`
  - `codex-solo.md`
- 문서 읽기 확인은 `read-checklists.md` 기준으로 자동 표시하도록 정리했다.
- 테스트 계정은 아래 두 개를 기준으로 운용 중이다.
  - `test1@test.com / Test123!`
  - `test2@test.com / Test123!`

## 검증 기본값

- `npm run build`
- `npm run test:run`
- `npx playwright test`
- 필요한 경우 실제 브라우저 시각 검수

## 관련 문서

- [single-handoff.md](../context/single-handoff.md)
- [service.md](../context/service.md)
- [orchestrator-worker.md](../modes/orchestrator-worker.md)
- [codex-solo.md](../modes/codex-solo.md)
- [read-checklists.md](../read-checklists.md)
- [.agents/workflows/tdd.md](../../.agents/workflows/tdd.md)
