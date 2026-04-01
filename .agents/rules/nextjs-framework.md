---
trigger: always_on
---

# Next.js 프레임워크 개발 컨벤션 및 룰 (Antigravity Rule)

## 이 문서의 역할

- 이 문서는 Next.js App Router 프로젝트에서 지켜야 할 구현 습관과 성능 규칙을 정리한 기술 문서다.
- 실제 API와 파일 구조는 Next.js 버전에 따라 달라질 수 있으므로, 작업 전 `node_modules/next/dist/docs/`의 최신 문서를 함께 확인한다.
- 서비스 해석이나 화면 문맥은 이 문서가 아니라 `docs/context/service.md`를 우선 기준으로 삼는다.

이 문서는 Next.js (App Router) 기반의 프로젝트를 개발할 때 일관된 코드 품질과 성능 최적화를 달성하기 위해 지켜야 할 주요 규칙들을 정의합니다. 개발자 및 인공지능 에이전트(Antigravity)는 프로젝트 코드를 작성하고 수정할 때 이 규칙을 최우선으로 준수해야 합니다.

## 1. 컴포넌트 렌더링 전략 (Rendering Strategy)

*   **Server Component 최우선 사용 (기본값 원칙):** React 18과 Next.js App Router의 강력한 이점을 살리기 위해 모든 컴포넌트는 기본적으로 서버 컴포넌트로 작성합니다.
*   **클라이언트 컴포넌트 최소화 및 말단(Leaf) 배치:** `useState`, `useEffect`, 이벤트 리스너(onClick 등)와 같은 클라이언트 사이드 상호작용이 반드시 필요한 경우에만 최상단에 `"use client"` 지시어를 선언합니다. 또한 상호작용이 필요한 그 특정 버튼이나 폼 위주로만 작게 분리하여 컴포넌트 트리의 가장 하위(Leaf node)에 위치시킵니다.

## 2. 코드 가독성 및 파일 분할 (Readability & Modularity)

*   **알아보기 쉽고 간결한 코드 작성:** 변수명과 함수명은 행동과 목적을 명확히 설명할 수 있게 짓습니다. 극단적인 숏코딩보다는 직관적이고 다른 팀원이 이해하기 쉬운 코드를 작성합니다. 주석이 없어도 흐름이 파악되는 클린 코드를 지향합니다.
*   **하나의 파일이 커지면 관심사에 따라 분리하기:** 단일 파일 안에 UI 마크업, 복잡한 비즈니스 로직, 데이터 패칭 로직이 섞여 파일이 지나치게 길어지는 것을 방지합니다. UI 조각들은 `components/`로 나누고, 복잡한 비즈니스 로직은 유스케이스나 훅(Hook)으로 분리해 단일 책임 원칙(SRP)을 지킵니다.

## 3. 데이터 패칭 및 상태 변경 (Data Fetching & Mutations)

*   **API Route 대신 Server Actions 선호:** 클라이언트에서 데이터를 생성/수정/삭제(Mutation)할 때 굳이 `/api/route.ts` 엔드포인트를 만들고 fetch를 호출하는 대신, Next.js의 `Server Action`(`"use server"`)을 활용하여 함수 호출 형태로 매끄럽게 통신하고 타입 안정성을 확보합니다.
*   **캐싱 및 재검증(Revalidation) 최적화:** `fetch` 사용 시 Next.js의 데이터 캐싱 전략을 고려합니다. 정적인 데이터는 캐싱하고, 데이터가 변경되었을 경우 `revalidatePath` 또는 `revalidateTag`를 활용해 필요한 페이지만 정확히 무효화(Invalidate)하여 성능을 높입니다.

## 4. 성능 최적화 및 내장 기능 활용 (Performance & Built-in Features)

*   **Next.js 전용 최적화 컴포넌트 의무 사용:** 
    *   화면 전환 시 특별한 이유가 없다면 브라우저 새로고침을 유발하는 `<a>` 태그 대신 `<Link>` (`next/link`)를 사용해 프리패칭 이점을 얻습니다.
    *   모든 이미지 에셋은 `<img>` 대신 `<Image>` (`next/image`)를 사용하여 자동 리사이징 및 WebP/AVIF 최적화를 적용받습니다.
    *   Web Font는 `<link>` 대신 `next/font` 모듈을 사용해 자체 호스팅함으로써 레이아웃 시프트(CLS) 현상을 막습니다.
*   **점진적 UI (Streaming & Suspense):** 렌더링 과정에서 데이터 로딩이 오래 걸리는 컴포넌트 블록은 React의 `<Suspense>`로 감싸고 스켈레톤(Skeleton) UI를 배치하여, 먼저 보여줄 수 있는 정적인 UI가 지연되지 않고 화면에 즉시 렌더링되게 합니다.
*   **파일 시스템 기반 상태 처리:** 로딩 상태와 에러 화면을 구현할 때는 컴포넌트 안에서 상태값(`isLoading`, `isError`)을 만들지 않고 Next.js 예약어 파일인 `loading.tsx`, `error.tsx`를 적극적으로 활용합니다.
