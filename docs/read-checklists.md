# Read Checklists

이 문서는 AI가 실제로 어떤 문서를 읽었는지 확인하기 위한 상황별 체크리스트 모음이다.

## 사용 원칙

- 사용자가 모드 지시를 내리면, 현재 상황에 맞는 체크리스트를 **자동으로 함께 제출**한다.
- 실제로 읽은 문서만 `[V]`로 표시한다.
- 아직 읽지 않은 문서는 `[ ]`로 둔다.
- 사용자가 체크리스트를 따로 요청하지 않아도 된다.
- 구현이나 분석을 시작할 때, 응답 안에 체크리스트 결과를 함께 포함하면 된다.
- 출력할 때는 `문서 확인 체크리스트` 같은 기계적인 제목보다, `작업 전 아래의 문서들을 확인하였습니다.` 같은 자연스러운 문장형 안내를 사용한다.

## 체크리스트 출력 형식

```text
작업 전 아래의 문서들을 확인하였습니다.
- README.md [V]
- AGENTS.md [V]
- single-handoff.md [V]
- service.md [V]
- current-task.md [ ]
```

## 1. 새 대화, Gemini 여유 있음

오케스트레이터-워커 모드로 시작할 때 사용하는 체크리스트

- README.md [ ]
- AGENTS.md [ ]
- orchestrator-worker.md [ ]
- single-handoff.md [ ]
- service.md [ ]
- current-task.md [ ]
- manager-sync.md [ ]
- tdd.md [ ]
- service-context.md [ ]

## 2. 새 대화, Gemini 부족함

Codex 단독 모드로 시작할 때 사용하는 체크리스트

- README.md [ ]
- AGENTS.md [ ]
- codex-solo.md [ ]
- single-handoff.md [ ]
- service.md [ ]
- current-task.md [ ]
- tdd.md [ ]
- service-context.md [ ]

## 3. 새 대화, 새 작업 시작, Gemini 여유 있음

새 작업을 오케스트레이터-워커 모드로 시작할 때 사용하는 체크리스트

- README.md [ ]
- AGENTS.md [ ]
- orchestrator-worker.md [ ]
- single-handoff.md [ ]
- service.md [ ]
- current-task.md [ ]
- manager-sync.md [ ]
- tdd.md [ ]
- service-context.md [ ]

추가 확인 항목

- current-task.md를 이번 작업 기준으로 갱신할 준비가 되었는가 [ ]

## 4. 새 대화, 새 작업 시작, Gemini 부족함

새 작업을 Codex 단독 모드로 시작할 때 사용하는 체크리스트

- README.md [ ]
- AGENTS.md [ ]
- codex-solo.md [ ]
- single-handoff.md [ ]
- service.md [ ]
- current-task.md [ ]
- tdd.md [ ]
- service-context.md [ ]

추가 확인 항목

- current-task.md를 이번 작업 기준으로 갱신할 준비가 되었는가 [ ]

## 5. 같은 대화에서 현재 모드 유지, 이어서 진행

이미 작업 중인 같은 모드를 유지하면서 이어갈 때 사용하는 체크리스트

- current-task.md [ ]
- single-handoff.md [ ]

필요 시 추가

- service.md [ ]
- tdd.md [ ]
- service-context.md [ ]

## 6. 같은 대화에서 현재 모드 유지, 새 작업 시작

현재 모드는 유지하지만 작업 주제가 새로 시작될 때 사용하는 체크리스트

- current-task.md [ ]
- single-handoff.md [ ]
- service.md [ ]
- tdd.md [ ]
- service-context.md [ ]

추가 확인 항목

- current-task.md를 새 작업 기준으로 갱신할 준비가 되었는가 [ ]

## 7. 이원화 구조에서 Codex 단독으로 전환

작업 도중 orchestrator-worker 모드에서 codex-solo 모드로 전환할 때 사용하는 체크리스트

- current-task.md [ ]
- single-handoff.md [ ]
- codex-solo.md [ ]
- service.md [ ]
- tdd.md [ ]
- service-context.md [ ]

추가 확인 항목

- current-task.md에 현재 진행 상태가 반영되었는가 [ ]
- single-handoff.md에 프로젝트 상태 변화가 반영되었는가 [ ]

## 8. Codex 단독에서 이원화 구조로 전환

작업 도중 codex-solo 모드에서 orchestrator-worker 모드로 전환할 때 사용하는 체크리스트

- current-task.md [ ]
- single-handoff.md [ ]
- manager-sync.md [ ]
- orchestrator-worker.md [ ]
- service.md [ ]
- tdd.md [ ]
- service-context.md [ ]

추가 확인 항목

- current-task.md에 현재 진행 상태가 반영되었는가 [ ]
- single-handoff.md에 프로젝트 상태 변화가 반영되었는가 [ ]
- manager-sync.md에 관리자 검토 포인트가 반영되었는가 [ ]

## 9. 대화 종료 전 상태 저장

작업을 마무리하기 전에 상태 저장 여부를 확인하는 체크리스트

- current-task.md [ ]
- single-handoff.md [ ]

이원화 구조일 때 추가

- manager-sync.md [ ]

## 10. 자동 표시 원칙

사용자는 아래처럼만 말하면 된다. 체크리스트는 AI가 자동으로 함께 보여준다.

```text
README.md를 읽고 codex-solo 모드로 진행해.
```

```text
README.md를 읽고 orchestrator-worker 모드로 진행해.
```
