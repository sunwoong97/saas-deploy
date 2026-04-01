# Orchestrator-Worker Mode

이 문서는 `Gemini가 오케스트레이터`, `Codex가 워커`로 동작하는 이원화 작업 방식의 실행 문서다.

## 언제 이 모드를 쓰는가

- Gemini 토큰이 충분한 경우
- 설계, 리뷰, 작업 지시를 Gemini가 맡고 구현과 검증을 Codex가 맡고 싶을 때
- 작업을 단계적으로 쪼개고 결과 승인 단계를 분명히 두고 싶을 때

## 역할 분담

- **Gemini**
  - 작업 목표 정의
  - 우선순위 결정
  - 아키텍처 및 품질 기준 제시
  - Worker 결과 검증 및 승인
- **Codex**
  - 코드 구현
  - 테스트 실행
  - 브라우저 검수
  - 변경 내역과 검증 결과 보고

## 읽는 순서

1. [../../AGENTS.md](../../AGENTS.md)
2. [../context/single-handoff.md](../context/single-handoff.md)
3. [../context/service.md](../context/service.md)
4. [../tasks/current-task.md](../tasks/current-task.md)
5. [../sync/manager-sync.md](../sync/manager-sync.md)
6. [../../.agents/workflows/tdd.md](../../.agents/workflows/tdd.md)
7. [../../.agents/rules/service-context.md](../../.agents/rules/service-context.md)
8. 필요 시:
   - [../../.agents/rules/architecture.md](../../.agents/rules/architecture.md)
   - [../../.agents/rules/nextjs-framework.md](../../.agents/rules/nextjs-framework.md)
   - [../../.agents/rules/tech-stack.md](../../.agents/rules/tech-stack.md)

## 시작 전 체크리스트

- 작업 시작 전 [../read-checklists.md](../read-checklists.md)에서 현재 상황에 맞는 체크리스트를 자동으로 함께 제시한다.
- 새 대화에서 시작하면 `새 대화, Gemini 여유 있음` 체크리스트를 사용한다.
- Codex 단독 모드에서 넘어왔다면 `Codex 단독에서 이원화 구조로 전환` 체크리스트를 사용한다.
- 체크리스트에는 실제로 읽은 문서만 `[V]`로 표시한다.

## 실행 원칙

1. Gemini는 먼저 작업 목표를 정리하고 [../tasks/current-task.md](../tasks/current-task.md)를 현재 작업 기준으로 갱신한다.
2. Codex는 위 문서들을 읽고 구현한다.
3. Codex는 구현 후 아래를 직접 검증한다.
   - `npm run build`
   - `npm run test:run`
   - `npx playwright test`
   - 필요한 경우 실제 브라우저 검수
4. Gemini는 Worker의 결과물을 다시 검토하고 승인 여부를 판단한다.

## 보고 원칙

- Codex는 구현 요약만이 아니라 실제 검증 결과를 함께 보고해야 한다.
- 깨진 문구를 고쳤다면 수정 전/수정 후 문구를 함께 보고해야 한다.
- 테스트가 환경 문제로 실패하면 시도한 명령과 실패 원인을 명시해야 한다.
