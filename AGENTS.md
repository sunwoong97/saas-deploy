<!-- BEGIN:nextjs-agent-rules -->
# 🤖 AI 에이전트 작업 진입 규칙

본 프로젝트는 아래 두 가지 작업 모드를 지원합니다.

### 1. 지원 모드

- **Orchestrator-Worker 모드**: Gemini가 오케스트레이터, Codex가 워커로 동작
- **Codex Solo 모드**: Codex가 단독으로 구현과 검증까지 수행

### 2. 시작 문서

작업 시작 전 먼저 [README.md](./README.md)를 읽고 현재 상황에 맞는 모드를 선택합니다.

### 3. 공통 기준 문서

모드를 선택한 뒤에는 아래 문서를 공통 기준으로 확인합니다.

1. `docs/context/single-handoff.md`
2. `docs/context/service.md`
3. `docs/tasks/current-task.md`
4. `.agents/workflows/tdd.md`
5. `.agents/rules/service-context.md`

### 4. 문서 운영 원칙

- 사람용 운영 문서는 `docs/` 아래를 기준으로 사용합니다.
- 루트의 `README.md`는 모드 선택 허브입니다.
- 서비스 문맥은 `docs/context/service.md`와 `.agents/rules/service-context.md`를 우선 기준으로 삼습니다.

### 5. 기술 스택 유의사항

Next.js 버전별 파생 변경 사항에 주의하십시오. `node_modules/next/dist/docs/`를 참조하여 최신 API와 규칙을 먼저 확인하십시오.
<!-- END:nextjs-agent-rules -->
