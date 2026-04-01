# Editorial Cloud Work Modes

이 문서는 이 저장소의 최종 진입 README다. 새 대화나 새 작업을 시작할 때는 먼저 이 문서를 읽고, 현재 상황에 맞는 작업 모드를 하나 선택해서 해당 문서의 방식대로 진행하면 된다.

## 지원하는 작업 모드

### 1. Gemini 토큰이 여유로운 경우

- 작업 방식: `오케스트레이터(Gemini) - 워커(Codex)` 이원화 구조
- 시작 문서: [docs/modes/orchestrator-worker.md](./docs/modes/orchestrator-worker.md)

### 2. Gemini 토큰이 부족한 경우

- 작업 방식: `Codex 단독 작업`
- 시작 문서: [docs/modes/codex-solo.md](./docs/modes/codex-solo.md)

## 공통 기준 문서

모드와 상관없이 아래 문서들은 공통 기준으로 사용된다.

- 현재 상태: [docs/context/single-handoff.md](./docs/context/single-handoff.md)
- 서비스 철학과 UX 기준: [docs/context/service.md](./docs/context/service.md)
- 현재 활성 작업: [docs/tasks/current-task.md](./docs/tasks/current-task.md)
- 규칙과 워크플로:
  - [AGENTS.md](./AGENTS.md)
  - [.agents/workflows/tdd.md](./.agents/workflows/tdd.md)
  - [.agents/rules/service-context.md](./.agents/rules/service-context.md)
- 실제 지시문 예시:
  - [docs/command-examples.md](./docs/command-examples.md)
- 문서 확인 체크리스트:
  - [docs/read-checklists.md](./docs/read-checklists.md)

## 문서 구조

```text
docs/
├── command-examples.md
├── read-checklists.md
├── modes/
│   ├── orchestrator-worker.md
│   └── codex-solo.md
├── context/
│   ├── single-handoff.md
│   └── service.md
├── tasks/
│   └── current-task.md
├── sync/
│   ├── manager-sync.md
│   └── codex-handoff.md
└── archive/
    └── legacy-instruction.md
```

## 빠른 사용법

- Gemini가 충분하면:
  - [docs/modes/orchestrator-worker.md](./docs/modes/orchestrator-worker.md)를 읽고 그 절차대로 진행
- Gemini가 부족하면:
  - [docs/modes/codex-solo.md](./docs/modes/codex-solo.md)를 읽고 그 절차대로 진행

## 참고

- `AGENTS.md`, `CLAUDE.md`, `.agents/rules/*`, `.agents/workflows/*`는 도구 및 에이전트 호환성을 위해 루트와 `.agents` 경로에 유지한다.
- 사람용 설명 문서는 `README.md`를 제외하고 `docs/` 아래에 정리한다.
