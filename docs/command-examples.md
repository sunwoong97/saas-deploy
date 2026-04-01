# Command Examples

이 문서는 사용자가 AI에게 실제로 어떤 문장으로 지시하면 되는지 정리한 예시 모음이다.

## 기본 원칙

- 현재 문서 구조에서는 주요 문서 이름이 모두 유일하므로, 보통은 **파일명만으로 충분**하다.
- 따라서 실제 지시문에서는 절대 경로를 쓰지 않는다.
- 상대 경로도 보통 필요 없다.
- 나중에 같은 이름의 문서가 생겨서 헷갈릴 때만 상대 경로를 쓴다.
- 모드 지시를 받으면 해당 상황의 체크리스트 결과는 자동으로 함께 보여준다.

## 가장 자주 쓰는 명령

### 1. 새 대화, Gemini 여유 있음

```text
README.md를 읽고 orchestrator-worker 모드로 진행해.
current-task.md 기준으로 이어가.
```

### 2. 새 대화, Gemini 부족함

```text
README.md를 읽고 codex-solo 모드로 진행해.
current-task.md 기준으로 이어가.
```

### 3. 새 대화, 새 작업 시작, Gemini 여유 있음

```text
README.md를 읽고 orchestrator-worker 모드로 진행해.
새 작업이니 current-task.md를 이번 작업 기준으로 먼저 업데이트하고 시작해.
```

### 4. 새 대화, 새 작업 시작, Gemini 부족함

```text
README.md를 읽고 codex-solo 모드로 진행해.
새 작업이니 current-task.md를 이번 작업 기준으로 먼저 업데이트하고 시작해.
```

## 같은 대화에서 계속 작업할 때

### 5. 현재 모드 유지, 이어서 진행

```text
현재 모드는 유지하고 current-task.md 기준으로 이어서 진행해.
```

### 6. 현재 모드 유지, 새 작업 시작

```text
현재 모드는 유지하고 새 작업으로 진행해.
먼저 current-task.md를 새 작업 기준으로 갱신한 뒤 시작해.
```

## 작업 도중 모드 전환

### 7. 이원화 구조에서 Codex 단독으로 전환

```text
전환 전에 current-task.md와 single-handoff.md를 갱신해.
그 다음 README.md 기준으로 codex-solo 모드로 전환해서 진행해.
```

### 8. Codex 단독에서 이원화 구조로 전환

```text
전환 전에 current-task.md와 single-handoff.md를 갱신해.
그 다음 README.md 기준으로 orchestrator-worker 모드로 전환해서 진행해.
manager-sync.md도 관리자 검토용으로 갱신해.
```

## 대화 마무리 전에 상태 저장

### 9. 공통 상태 저장

```text
마무리 전에 current-task.md와 single-handoff.md를 최신 상태로 정리해.
```

### 10. 이원화 구조에서 관리자 검토 정보까지 저장

```text
마무리 전에 current-task.md와 single-handoff.md를 최신 상태로 정리해.
manager-sync.md도 관리자 검토용으로 갱신해.
```

## 모드 문서를 직접 지정하고 싶을 때

### 11. 이원화 구조 직접 지정

```text
orchestrator-worker.md를 읽고 그 방식대로 작업해.
```

### 12. Codex 단독 직접 지정

```text
codex-solo.md를 읽고 그 방식대로 작업해.
```

## 필요할 때만 함께 붙이면 좋은 문장

### 서비스 기준을 다시 강조하고 싶을 때

```text
service.md 기준으로 제품 맥락과 카피를 맞춰서 진행해.
```

### 현재 상태 문서를 먼저 확인시키고 싶을 때

```text
single-handoff.md를 먼저 확인하고 진행해.
```

### 테스트 절차를 분명히 하고 싶을 때

```text
tdd.md와 service-context.md를 참고해서 진행해.
```

## 요약

- 보통은 `README.md`, `current-task.md`, `single-handoff.md` 같은 **파일명만으로 충분**하다.
- 절대 경로는 실제 작업 지시문에서 필요 없다.
- 상대 경로도 문서명이 충돌하지 않는 한 필요 없다.
