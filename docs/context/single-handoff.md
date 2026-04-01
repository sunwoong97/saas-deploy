# Single Handoff

이 문서는 현재 프로젝트 상태를 파악하는 정식 단일 진입 문서다. 새 대화에서는 이 문서를 먼저 읽고 시작하는 것을 기본 원칙으로 한다.

## 0. 이 문서의 역할

- 현재 상태와 우선 규칙을 가장 빠르게 파악하는 기준 문서다.
- `../sync/manager-sync.md`와 `../sync/codex-handoff.md`는 이 문서를 보완하는 보조 문서다.
- `../tasks/current-task.md`는 현재 활성 작업 또는 마지막 완료 마일스톤 기록용 문서다.

## 1. 프로젝트 정체성

- 프로젝트명: `Editorial Cloud`
- 성격: 지식 문서와 노트를 팀 단위로 정리, 검색, 편집하는 프리미엄 문서 SaaS
- 기준 디자인: `design/` 폴더의 HTML 목업
- 핵심 제품 원칙:
  - 한국어 중심 UI
  - 프리미엄하고 정돈된 인상
  - 문서/노트 경험이 서비스 중심 기능
  - 무료 사용자는 결제 전까지 노트 조회/생성/수정/삭제가 제한됨

## 2. 새 대화에서 반드시 지켜야 할 규칙

- 이 프로젝트는 Next.js 최신 규칙을 따르므로 작업 전에 `node_modules/next/dist/docs/`의 관련 문서를 먼저 확인한다.
- 우선 참조 규칙 순서:
  - `../../AGENTS.md`
  - `docs/context/single-handoff.md` 이 문서
  - `../../.agents/workflows/tdd.md`
  - `../../.agents/rules/service-context.md`
  - `docs/context/service.md`
- 기존 `.agents/rules` 중 일부는 이커머스 문맥이 남아 있으므로, 서비스 해석은 `docs/context/service.md`와 `../../.agents/rules/service-context.md`를 우선 기준으로 삼는다.
- Worker는 결과물을 구현만 하지 말고 반드시 검증까지 수행해야 한다.
  - 가능한 경우 `npm run build`
  - 가능한 경우 `npm run test:run`
  - 가능한 경우 `npx playwright test`
  - 브라우저 시각 검수
- Orchestrator 또는 관리자 AI는 Worker의 결과물을 다시 검증하고, 규칙 준수 여부를 확인해야 한다.
- 깨진 문구를 수정할 때는 항상 아래 형식으로 보고한다.
  - 수정 위치
  - 수정 전 문구
  - 수정 후 문구

## 3. 현재 아키텍처 원칙

- 기본 구조는 Clean Architecture 지향이다.
  - `app/`: Presentation
  - `core/application`: Use case, ports, DI
  - `core/domain`: 엔티티, 정책
  - `core/infrastructure`: Supabase, Toss 등 외부 연동
- 데이터 접근 원칙:
  - UI에서 DB 직접 접근 금지
  - `Use Case -> Repository` 레이어를 통과
- 인증/데이터:
  - Supabase Auth 사용
  - `public."user"` 테이블을 별도로 두고 `auth.users`와 트리거로 동기화
  - 다른 테이블의 사용자 참조는 `public."user"` 기준
- 라우트 보호:
  - Next 16 기준으로 `middleware.ts` 대신 `proxy.ts` 사용 중

## 4. 이미 구현된 핵심 기능

- 랜딩 페이지 구현
- 인증 페이지 구현
  - Supabase 이메일 로그인/회원가입
  - OAuth 콜백 처리
- 대시보드 구현
- 노트 상세/편집 화면 구현
- 결제 페이지 구현
  - Toss 결제창 방식 사용
  - 테스트용 키로 동작
- 결제 시도 상태 기록 구현
  - `pending`
  - `cancelled`
  - `failed`
  - `succeeded`
- 결제 성공 시 워크스페이스 플랜 활성화 및 노트 권한 개방
- 오늘 결제 대상 빌링키 일괄 결제 함수 구현
  - `subscriptions`의 `current_period_end`를 기준으로 오늘 결제 대상 조회
  - Toss 빌링키 자동결제 실행
  - 성공/실패 결과를 `billing_invoices`와 구독 상태에 반영
- 빌링키 발급 후 첫 결제 자동 실행 구현
  - 결제 페이지에서 Toss 빌링 등록창 호출
  - `authKey`로 빌링키 발급
  - 발급 직후 빌링키로 첫 결제 실행
  - 성공 시 구독과 첫 인보이스를 함께 저장
- 대시보드 구독 취소 예약 구현
  - 대시보드에서 구독 취소 확인 다이얼로그 표시
  - 취소 확정 시 Toss 빌링키 삭제
  - `subscriptions.cancel_at_period_end` 저장
  - 다음 결제일 전까지는 유료 권한 유지, 기간 만료 후에는 무료 접근으로 해석
- 로그아웃 버튼 구현
- 작업 모드 문서 체계 구현
  - `README.md`를 작업 모드 선택 허브로 정리
  - `orchestrator-worker.md`, `codex-solo.md` 추가
  - `read-checklists.md` 추가
  - 사람용 운영 문서를 `docs/` 아래로 재배치

## 5. 현재 라우트 보호 정책

- 공개:
  - `/`
- 게스트 전용:
  - `/auth`
- 로그인 필요:
  - `/payment`
  - `/payment/done`
  - `/payment/fail`
- 로그인 + 결제 필요:
  - `/dashboard`
  - `/notes/[noteId]`
- 현재 의도된 동작:
  - 비로그인 사용자가 보호 라우트 접근 시 `/auth?next=...` 리다이렉트
  - 무료 사용자가 `/dashboard` 또는 `/notes/[noteId]` 접근 시 `/payment?required=notes`
  - 결제 완료 사용자가 `/payment` 접근 시 `/dashboard`
  - 로그인 사용자가 `/auth` 접근 시 내부 페이지로 우회

## 6. 실제 검증 완료 상태

- 비로그인 보호 라우트 동작 확인 완료
- 무료 사용자와 결제 완료 사용자 각각으로 실제 로그인 검증 완료
- 브라우저를 띄운 상태에서 보호 정책 시나리오 검증 완료
- `npm run build`는 최근 기준 통과
- `npm run test:run`은 최근 기준 통과
- `npx playwright test`는 최근 기준 통과한 이력 있음
- 단, sandbox 내부에서는 `npm run test:run`이 `spawn EPERM`으로 막힐 수 있어 권한 이슈를 다시 확인해야 함

## 7. 테스트 계정

- 무료 사용자
  - 이메일: `test1@test.com`
  - 비밀번호: `Test123!`
  - 성격: 회원가입만 한 사용자, 결제 미완료
- 결제 완료 사용자
  - 이메일: `test2@test.com`
  - 비밀번호: `Test123!`
  - 성격: 결제 완료 후 노트 권한이 열린 사용자

## 8. 현재 실제 데이터 상태

- 무료 사용자 데이터
  - 사용자명: `한지민`
  - 워크스페이스: `지민 편집 스튜디오`
  - 대표 노트: `개인 아카이브 정리 계획`
- 결제 완료 사용자 데이터
  - 사용자명: `박도윤`
  - 워크스페이스: `도윤 콘텐츠 랩`
  - 대표 노트: `4월 브랜드 캠페인 기획안`

주의:
- 과거에 `??`, `???` 같은 깨진 값이 DB에 실제로 들어가 있었고, 이를 다시 정상 한글 데이터로 교체한 상태다.
- PowerShell 출력 인코딩 때문에 터미널에서 다시 깨져 보일 수 있지만, 실제 DB 값과 브라우저 렌더링이 우선 기준이다.

## 9. 중요한 파일

- 작업 모드와 시작 문서
  - `README.md`
  - `docs/modes/orchestrator-worker.md`
  - `docs/modes/codex-solo.md`
  - `docs/read-checklists.md`
- 서비스 문맥
  - `docs/context/service.md`
  - `.agents/rules/service-context.md`
- 작업 인수인계
  - `docs/sync/manager-sync.md`
  - `docs/sync/codex-handoff.md`
- 라우트 보호
  - `proxy.ts`
- 인증
  - `app/auth/page.tsx`
  - `app/auth/auth-form.tsx`
  - `app/auth/actions.ts`
  - `app/auth/callback/route.ts`
- 보호 레이아웃 및 주요 화면
  - `app/(protected)/layout.tsx`
  - `app/(protected)/dashboard/page.tsx`
  - `app/(protected)/dashboard/actions.ts`
  - `app/(protected)/dashboard/subscription-management-card.tsx`
  - `app/(protected)/notes/[noteId]/page.tsx`
- 결제
  - `app/payment/page.tsx`
  - `app/payment/payment-content.tsx`
  - `app/payment/done/page.tsx`
  - `app/payment/fail/page.tsx`
  - `app/api/payment/attempts/route.ts`
  - `app/api/payment/attempts/[attemptId]/status/route.ts`
  - `app/api/payment/confirm/route.ts`
  - `lib/billing/charge-billing-keys-due-today.ts`
- 도메인/유스케이스
  - `core/domain/policies/note-access.ts`
  - `core/domain/policies/payment-attempt.ts`
  - `core/application/use-cases/ConfirmPayment.ts`
  - `core/application/use-cases/IssueBillingKeyAndChargeFirstPayment.ts`
  - `core/application/use-cases/CancelSubscriptionAtPeriodEnd.ts`
  - `core/application/use-cases/TossBilling.ts`
  - `core/application/use-cases/ChargeDueBillingKeys.ts`
  - `core/application/use-cases/UpdatePaymentAttemptStatus.ts`
  - `core/application/use-cases/GetPaymentAttempt.ts`
  - `core/infrastructure/repositories/SupabasePaymentAttemptRepository.ts`
  - `core/infrastructure/repositories/SupabaseRecurringBillingRepository.ts`
  - `core/infrastructure/repositories/SupabaseSubscriptionRepository.ts`
  - `core/infrastructure/repositories/SupabaseWorkspaceRepository.ts`

## 10. 미완료 또는 주의할 점

- 일부 오래된 문서 파일은 터미널에서 인코딩이 깨져 보일 수 있다.
- 기존 규칙 문서 일부는 서비스 문맥과 완전히 맞지 않는다.
- 결제는 테스트 환경 기준이다. 운영 결제 전환은 아직 아니다.
- Vercel Cron Job 엔트리포인트는 아직 구현되지 않았고, 일괄 결제 함수만 먼저 준비된 상태다.
- 아직도 화면 곳곳에 영문 샘플 문구나 깨진 데이터가 남아 있을 수 있으므로, 브라우저 실화면 기준 점검이 계속 필요하다.
- `preview=1` 같은 개발용 우회 경로가 남아 있다면 운영 기준으로 유지할지 제거할지 판단이 필요하다.
- 작업 시작 시 문서 확인 결과는 `read-checklists.md` 형식으로 자동 표시하도록 정리되어 있다.

## 11. 새 대화에서 바로 시작할 때 권장 절차

1. `README.md`를 읽고 작업 모드 선택
2. 선택한 모드 문서 읽기
3. `docs/context/single-handoff.md`와 `docs/context/service.md` 확인
4. `docs/tasks/current-task.md` 확인
5. `docs/read-checklists.md` 기준으로 읽은 문서 결과 자동 표시
6. 작업 관련 화면이면 `design/` 목업 확인
7. 관련 파일 검색 후 현재 구현 상태 파악
8. 필요한 경우 테스트 계정으로 직접 브라우저 검증
9. 수정 후 build/test/브라우저 검수
10. 깨진 문구 수정 시 수정 전/후 문구 함께 보고

## 12. 관리자 AI 또는 다음 Worker를 위한 한 줄 요약

이 프로젝트는 `Editorial Cloud`라는 문서 SaaS이며, 현재 Supabase 인증, 결제 기반 권한 개방, 대시보드/노트/결제/라우트 보호까지 구현된 상태다. 새 작업자는 이 문서를 기준으로 규칙을 지키면서 브라우저 기준으로 한국어 UI와 권한 흐름을 검증하며 이어서 작업하면 된다.
