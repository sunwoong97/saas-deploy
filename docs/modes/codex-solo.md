# Codex Solo Mode

이 문서는 `Codex가 단독으로 구현과 검증을 수행하는` 작업 방식의 실행 문서다.

## 언제 이 모드를 쓰는가

- Gemini 토큰이 부족한 경우
- 새 conversation에서 빠르게 이어서 작업해야 하는 경우
- 구현, 검증, 상태 정리를 Codex가 스스로 끝까지 책임져야 하는 경우

## 기본 책임

- 작업 범위 파악
- 필요한 문서 확인
- 코드 구현
- 테스트 및 브라우저 검수
- 현재 상태 문서 갱신

## 읽는 순서

1. [../../AGENTS.md](../../AGENTS.md)
2. [../context/single-handoff.md](../context/single-handoff.md)
3. [../context/service.md](../context/service.md)
4. [../tasks/current-task.md](../tasks/current-task.md)
5. [../../.agents/workflows/tdd.md](../../.agents/workflows/tdd.md)
6. [../../.agents/rules/service-context.md](../../.agents/rules/service-context.md)
7. 필요 시:
   - [../sync/codex-handoff.md](../sync/codex-handoff.md)
   - [../../.agents/rules/architecture.md](../../.agents/rules/architecture.md)
   - [../../.agents/rules/nextjs-framework.md](../../.agents/rules/nextjs-framework.md)
   - [../../.agents/rules/tech-stack.md](../../.agents/rules/tech-stack.md)

## 시작 전 체크리스트

- 작업 시작 전 [../read-checklists.md](../read-checklists.md)에서 현재 상황에 맞는 체크리스트를 자동으로 함께 제시한다.
- 새 대화에서 시작하면 `새 대화, Gemini 부족함` 체크리스트를 사용한다.
- 이원화 구조에서 넘어왔다면 `이원화 구조에서 Codex 단독으로 전환` 체크리스트를 사용한다.
- 체크리스트에는 실제로 읽은 문서만 `[V]`로 표시한다.

## 실행 원칙

1. 먼저 현재 작업과 최신 상태를 파악한다.
2. 작업이 시작되면 [../tasks/current-task.md](../tasks/current-task.md)를 현재 목표 기준으로 갱신한다.
3. 구현 후 가능한 검증을 직접 수행한다.
   - `npm run build`
   - `npm run test:run`
   - `npx playwright test`
   - 실제 브라우저 검수
4. 작업이 끝나면 필요한 상태 문서를 갱신한다.
   - 현재 상태 변경이 크면 [../context/single-handoff.md](../context/single-handoff.md)
   - 관리자 검토가 필요하면 [../sync/manager-sync.md](../sync/manager-sync.md)

## 보고 원칙

- 최종 답변에는 무엇을 바꿨는지, 무엇을 검증했는지, 무엇이 남았는지를 분명히 적는다.
- 깨진 문구를 수정했으면 수정 전/수정 후 문구를 함께 적는다.
- 테스트가 막혔으면 실패 원인까지 함께 적는다.
