---
trigger: always_on
---

# 기술 스택 컨벤션 및 룰 (Tech Stack Rules)

## 이 문서의 역할

- 이 문서는 Next.js와 Supabase 중심의 기술 스택 제약과 보안 규칙을 정리한다.
- 현재 코드베이스가 이 규칙을 어디까지 반영했는지는 `docs/context/single-handoff.md`를 먼저 확인한다.
- 서비스 문맥보다 기술 구현 규칙이 중심이므로, 제품 카피나 화면 의도 판단에는 `docs/context/service.md`를 우선 참고한다.

이 문서는 본 프로젝트의 핵심 기술 스택인 **Next.js (App Router)**와 **Supabase**를 연동하고 활용할 때 지켜야 할 아키텍처 및 보안, 성능 관련 필수 규칙들을 정의합니다.

## 1. Supabase & Next.js SSR 연동 (Server-Side Fetching)

*   **서버 환경 기반 데이터 통신 (`@supabase/ssr`)**: 브라우저(클라이언트)에서 무분별하게 DB를 조회하는 방식은 지양합니다. 사용자 세션 및 쿠키 검증이 필요한 DB 조작은 **서버 컴포넌트(Server Components)**와 **서버 액션(Server Actions)** 내에서 `@supabase/ssr` 패키지를 통해 인증 쿠키를 안전하게 주고받으며 처리합니다.
*   **클라이언트 통신은 상태 구독(Realtime) 등 필수적인 경우에만 허용**: 기존처럼 클라이언트단에서 `supabase.from('table').select()`를 호출하기보단, 프론트엔드 UI 컴포넌트는 오직 렌더링에만 집중하고 데이터의 소유권과 보안은 서버가 관리하도록 합니다.

## 2. Supabase 클라이언트의 중앙화 및 추상화

*   **환경별 단일 유틸리티 구조 사용**: Next.js App Router는 동작 환경(Server Component, Client Component, Server Action, Route Handler)에 따라 쿠키 처리 방식이 다릅니다. 따라서 각 환경에 맞춰 Supabase 클라이언트를 초기화하는 유틸리티 함수들(예: `utils/supabase/server.ts`, `utils/supabase/client.ts`)을 미리 구성해 두고 이것만을 일관되게 import 하여 사용해야 합니다.
*   **인프라 종속성 분리 (Clean Architecture)**: 이전 대화에서 논의한 구조에 따르면, Supabase 클라이언트 인스턴스는 UI나 비즈니스 규칙(Domain)이 위치한 곳에는 노출되지 않아야 합니다. 대신 `core/infrastructure/repositories` 내부에서만 DB 통신용으로 사용되어야 합니다.

## 3. 타입 안정성 (Type Safety & DB Types)

*   **자동화된 Database 타입 강력 적용**: 수동으로 TypeScript 인터페이스를 맞추는 실수를 방지하기 위해, 항상 Supabase CLI를 통해 PostgreSQL 스키마로부터 TypeScript 인터페이스 파일(`database.types.ts`)을 Generate(생성)하고 이를 연동합니다.
*   **Any 금지 및 강타입 쿼리 작성**: Supabase SDK 사용 시 반환값 타입이 자동으로 유추되도록 하여 `any` 사용을 금지하며, DB 스키마가 변경되면 즉각 빌드 타임에 에러를 캐치할 수 있도록 시스템을 구성합니다.

## 4. 보안 및 권한 (Security & RLS)

*   **Row Level Security (RLS) 최우선 설계**: Supabase 데이터의 보안 통제는 서버 로직 이전에 **데이터베이스 단(RLS Policy)에서 1차적으로 완벽하게 방어**되어야 합니다. 모든 테이블은 생성 즉시 RLS를 활성화(Enable)합니다.
*   **Service Role Key 우회 금지**: 관리자 권한 키인 `service_role` 키는 일반 사용자의 요청 흐름을 타는 비즈니스 로직에서 사용하는 것을 엄격하게 금지합니다. 오직 스케줄러, 웹훅 등 사용자 세션과 무관한 백업/백그라운드 통신에서만 예외적으로 활용합니다.

## 5. UI 및 스타일링 (Tailwind CSS 기반)

*   **유틸리티 퍼스트 스타일링**: 디자인과 관련된 CSS는 기본적으로 `Tailwind CSS`를 사용하며, 조건부 동적 클래스는 `clsx` 패키지와 스타일 충돌을 막아주는 `tailwind-merge` 패키지를 혼합한 유틸리티 함수(보통 `cn()`)를 통해서만 선언하도록 일관성을 유지합니다.

## 6. supabase 마이그레이션 (Migrations)
- supabase/migrations 폴더에 위치
- 마이그레이션을 수정하거나 삭제하거나 새로 생성할 때는 항상 사용자의 허가 받기
