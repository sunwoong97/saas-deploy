# ag-sync

이 문서는 관리자 AI가 빠르게 현재 상태를 확인하고 검증 포인트를 놓치지 않기 위한 요약본이다. 상세한 프로젝트 상태는 [single-handoff.md](../context/single-handoff.md)를 우선 기준으로 본다.

## 관리자 AI가 먼저 읽을 문서

1. [AGENTS.md](../../AGENTS.md)
2. [single-handoff.md](../context/single-handoff.md)
3. [service.md](../context/service.md)
4. [current-task.md](../tasks/current-task.md)
5. [.agents/workflows/tdd.md](../../.agents/workflows/tdd.md)
6. [.agents/rules/service-context.md](../../.agents/rules/service-context.md)

## 현재 상태 요약

- 프로젝트는 `Editorial Cloud` 문서 SaaS 기준으로 구현되고 있다.
- 현재 기준으로 인증, 대시보드, 노트 편집, 결제, 라우트 보호, 결제 후 권한 개방까지 구현된 상태다.
- 테스트 계정 2종을 통해 무료 사용자와 결제 완료 사용자 흐름 검증까지 수행된 상태다.
- 작업 문서 체계는 현재 `README.md`를 허브로 하고 `docs/` 아래 모드/컨텍스트/작업/동기화 문서로 정리된 상태다.
- 자세한 상태와 계정 정보는 [single-handoff.md](../context/single-handoff.md)에 정리되어 있다.

## 관리자 검증 체크리스트

- Worker가 실제로 지정된 워크플로를 따랐는지
- 서비스 해석이 [service.md](../context/service.md)와 어긋나지 않는지
- App Router, Supabase, 서버/클라이언트 경계 규칙이 지켜졌는지
- build, test, 브라우저 검수가 실제로 수행됐는지
- 깨진 문구 수정 시 수정 전/후 문구가 함께 보고됐는지
- 시작 응답에서 `read-checklists.md` 기준의 문서 확인 결과가 자동 표시되었는지

## 이 문서의 역할 제한

- 이 문서는 상세 구현 기록을 계속 누적하는 문서가 아니다.
- 충돌이 생기면 [single-handoff.md](../context/single-handoff.md)를 우선 기준으로 사용한다.
