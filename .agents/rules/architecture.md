---
trigger: always_on
---

# Next.js App Router 기반 Editorial Cloud (SaaS) 프로젝트를 위한 클린 아키텍처 및 협업 가이드

## 이 문서의 역할

- 이 문서는 현재 구현을 설명하는 문서라기보다, 앞으로 유지하거나 리팩터링할 때 따라야 할 아키텍처 목표와 협업 원칙을 설명한다.
- 현재 구현 상태와 예외 사항은 `docs/context/single-handoff.md`를 먼저 확인한다.
- 서비스 용어와 제품 우선순위는 `docs/context/service.md`와 `service-context.md`를 우선 기준으로 삼는다.

이 문서는 지적 자산 관리 SaaS 프로젝트(Editorial Cloud)에 클린 아키텍처(Clean Architecture) 원칙을 적용하기 위한 구조 및 다중 AI 에이전트(Manager-Worker) 협업 룰을 정의합니다.

## 0. AI 에이전트 협업 필수 규칙 (Manager-Worker Protocol)
- **리뷰 필수**: 실무를 담당하는 Worker(Codex CLI 등)가 작업을 완료하여 코드를 작성한 후에는, 반드시 지휘/관리자 AI (Antigravity/Manager)가 그 결과물을 1차 검수(Review)해야 합니다.
- 관리자 AI는 `git diff`나 파일 조회 결과, 브라우저 스크린샷 등을 바탕으로 아키텍처 원칙, 보안(RLS), 에러 여부를 점검한 뒤 다음 단계를 지시합니다.

## 1. 개요 (Overview)

클린 아키텍처의 핵심은 **관심사의 분리(Separation of Concerns)**와 **의존성 규칙(Dependency Rule)**입니다. 
- 모든 소스 코드의 의존성은 반드시 바깥쪽(인프라/UI)에서 안쪽(도메인/비즈니스 로직)으로 향해야 합니다.
- 내부의 도메인 로직은 외부 프레임워크(Next.js), 라이브러리(Supabase 등)의 변경에 영향을 받지 않아야 합니다.

## 2. 권장 폴더 구조 (Recommended Folder Structure)

프로젝트 루트에 `core` 폴더(또는 `src/core`)를 생성하여 프레임워크 로직(`app` 폴더)과 비즈니스 로직(`core` 폴더)을 명확하게 분리하는 것을 권장합니다.

```text
saas/
├── app/                  # [Presentation Layer] Next.js 렌더링 및 라우팅 (UI, Server Actions)
│   ├── (auth)/           # 인증 관련 화면
│   ├── dashboard/        # 대시보드 화면
│   ├── notes/            # 노트 편집 화면
│   └── components/       # 재사용 가능한 UI 컴포넌트
│
├── core/                 # [Clean Architecture Core] 핵심 비즈니스 로직 분리 영역
│   │
│   ├── domain/           # [Layer 1] 도메인 계층 (외부 의존성 없음)
│   │   ├── entities/     # 핵심 데이터 모델 정의 (예: Note.ts, Workspace.ts)
│   │
│   ├── application/      # [Layer 2] 애플리케이션 계층 (유스케이스 및 인터페이스)
│   │   ├── use-cases/    # 비즈니스 로직의 흐름 제어 (예: GetDashboardData.ts, CreateNote.ts)
│   │   └── ports/        # 통신을 위한 인터페이스 (예: INoteRepository.ts)
│   │
│   └── infrastructure/   # [Layer 3] 인프라스트럭처 계층 (외부 시스템과의 연동)
│       └── repositories/ # ports에 정의된 인터페이스의 실제 구현체 (예: SupabaseNoteRepository.ts)
│
├── lib/                  # 기타 유틸리티 및 클린 아키텍처 외적인 환경 설정 (Supabase client 등)
└── supabase/             # 마이그레이션 및 DB 타입 정의
```

## 3. 계층별 세부 역할 및 예시 (Layer Responsibilities & Examples)

### 3.1. Domain Layer (`core/domain`)
- **역할**: 애플리케이션의 핵심 비즈니스 규칙. 프레임워크나 외부 라이브러리에 의존하지 않는 순수 TypeScript 객체입니다.
- **예시 파일 (`core/domain/entities/Note.ts`)**:
  ```typescript
  export interface Note {
    id: string;
    title: string;
    content: string;
    isPinned: boolean;
  }
  ```

### 3.2. Application Layer (`core/application`)
- **역할**: 사용자의 요청에 따른 비즈니스 흐름(Use Case)을 지휘합니다. 저장소에 대한 **인터페이스(Ports)**를 정의함으로써 의존성을 역전시킵니다.
- **예시 파일 (`core/application/ports/INoteRepository.ts`)**:
  ```typescript
  import { Note } from '@/core/domain/entities/Note';
  
  export interface INoteRepository {
    getById(id: string): Promise<Note | null>;
  }
  ```
- **예시 파일 (`core/application/use-cases/GetNoteDetail.ts`)**:
  ```typescript
  import { INoteRepository } from '../ports/INoteRepository';
  import { Note } from '@/core/domain/entities/Note';

  export class GetNoteDetailUseCase {
    constructor(private noteRepository: INoteRepository) {}

    async execute(id: string): Promise<Note | null> {
      return await this.noteRepository.getById(id);
    }
  }
  ```

### 3.3. Infrastructure Layer (`core/infrastructure`)
- **역할**: `Application Layer`에서 정의한 인터페이스(`Ports`)의 동작을 실제로 구현합니다. (Supabase 통신 등)
- **예시 파일 (`core/infrastructure/repositories/SupabaseNoteRepository.ts`)**:
  ```typescript
  import { INoteRepository } from '@/core/application/ports/INoteRepository';
  import { Note } from '@/core/domain/entities/Note';
  import { createServerSupabaseClient } from '@/lib/supabase/server';

  export class SupabaseNoteRepository implements INoteRepository {
    async getById(id: string): Promise<Note | null> {
      const supabase = await createServerSupabaseClient();
      const { data } = await supabase.from('notes').select('*').eq('id', id).single();
      // 매핑 생략
      return data as any;
    }
  }
  ```

### 3.4. Presentation Layer (`app`)
- **역할**: Next.js의 라우팅과 렌더링, Server Actions을 담당하며 Use Case를 실행합니다.
