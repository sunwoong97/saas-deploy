import Link from "next/link";
import { FeatureCheckItem } from "@/components/shared/FeatureCheckItem";
import { PricingCard } from "@/components/shared/PricingCard";
import { SectionBadge } from "@/components/shared/SectionBadge";
import { PLAN_DEFINITIONS } from "@/core/domain/plans";
import { getCurrentUser } from "@/lib/auth";

const heroImage =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDs7XnpWDhC2zUfP8e28UF9wev1y0H8aWR-5Ap7l55E2KrIlHjedETOi7yk0sf3GDiYIzN_oPmIPrgJkqL5y8NoyWgtCTj1TFwwKbnYRf7m0uxYjvIbsHQGZ-czP18nFsTboPIRu2GI_baLl-VAha6IGYLc2WeOEx68JrH1EAwskusIvyIFfiqMUZJZLliJ1uBaBgGqcn_f4R3ViQDZvMn1XzIpBlSKABmoI7FuV5NADo9D0aThcs6leN4dUJVPB73u5PjPFSGbDOw";

type PricingPlan = {
  title: string;
  price: string;
  cadence?: string;
  features: string[];
  ctaHref: string;
  ctaLabel: string;
  mostPopular: boolean;
  contactId?: string;
};

const pricingPlans: PricingPlan[] = [
  {
    title: PLAN_DEFINITIONS.free.name,
    price: PLAN_DEFINITIONS.free.priceLabel,
    cadence: PLAN_DEFINITIONS.free.cadence,
    features: ["기본 문서 정리", "기기 2대 동기화", "기본 공유 링크"],
    ctaHref: "/auth",
    ctaLabel: "무료로 시작하기",
    mostPopular: false,
  },
  {
    title: PLAN_DEFINITIONS.pro.name,
    price: PLAN_DEFINITIONS.pro.priceLabel,
    cadence: PLAN_DEFINITIONS.pro.cadence,
    features: [
      "모든 기기 동기화",
      "AI 요약과 연결 추천",
      "고급 편집 히스토리",
      "결제 완료 후 노트 권한 활성화",
    ],
    ctaHref: "/payment",
    ctaLabel: "Pro 결제하기",
    mostPopular: true,
  },
  {
    title: PLAN_DEFINITIONS.enterprise.name,
    price: PLAN_DEFINITIONS.enterprise.priceLabel,
    cadence: PLAN_DEFINITIONS.enterprise.cadence,
    features: ["실시간 공동 편집", "SSO", "보안 정책 지원"],
    ctaHref: "mailto:support@editorial.cloud",
    ctaLabel: "도입 문의하기",
    mostPopular: false,
    contactId: "contact",
  },
];

export default async function LandingPage() {
  const user = await getCurrentUser();
  const primaryHref = user ? "/dashboard" : "/auth";
  const primaryLabel = user ? "대시보드로 이동" : "무료로 시작하기";

  return (
    <main className="pb-24 pt-16">
      <section className="mx-auto max-w-7xl px-8 pb-24 pt-10">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionBadge variant="primary">Editorial Cloud 2.0</SectionBadge>
            <h1 className="mt-6 max-w-4xl font-headline text-5xl font-extrabold tracking-[-0.05em] text-[var(--color-on-surface)] md:text-7xl">
              지식 자산을 위한
              <br />
              가장 우아한 작업 공간
            </h1>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-[var(--color-outline)]">
              아이디어, 초안, 첨부 파일, 리뷰 흐름을 한 곳에 모아 더 오래 남는 문서 작업 환경을 만듭니다.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                className="landing-primary-button px-8 py-4 text-center text-lg"
                href={primaryHref}
              >
                {primaryLabel}
              </Link>
              <Link
                className="rounded-2xl bg-[var(--color-surface-container-high)] px-8 py-4 text-center text-lg font-bold text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-variant)]"
                href="/payment"
              >
                결제 플랜 보기
              </Link>
            </div>

            <ul className="mt-12 space-y-4">
              <li>
                <FeatureCheckItem label="결제 완료 후 노트 조회, 생성, 수정, 삭제 권한 활성화" />
              </li>
              <li>
                <FeatureCheckItem label="팀 편집 흐름을 위한 실시간 동기화와 히스토리 관리" />
              </li>
              <li>
                <FeatureCheckItem label="프리미엄 문서 편집 경험과 클라우드 워크스페이스" />
              </li>
            </ul>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-[0_24px_80px_rgba(0,67,200,0.08)]">
            <img
              alt="Editorial Cloud dashboard preview"
              className="h-full w-full object-cover"
              src={heroImage}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/15 to-transparent" />
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-surface-container-low)] py-24">
        <div className="mx-auto max-w-7xl px-8">
          <div className="mb-16 text-center">
            <h2 className="font-headline text-4xl font-extrabold text-[var(--color-on-surface)]">
              결제와 권한이 바로 연결되는 구조
            </h2>
            <p className="mt-4 text-lg text-[var(--color-outline)]">
              유료 결제가 완료되면 워크스페이스 플랜이 즉시 업그레이드되고 노트 작업 권한도 함께 열립니다.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <article className="rounded-[2rem] bg-white p-8 shadow-sm">
              <div className="mb-4 text-2xl font-black text-[var(--color-primary)]">
                01
              </div>
              <h3 className="font-headline text-2xl font-bold">플랜 선택</h3>
              <p className="mt-3 text-[var(--color-on-surface-variant)]">
                Toss Payments 연동으로 워크스페이스에 맞는 유료 플랜을 선택합니다.
              </p>
            </article>
            <article className="rounded-[2rem] bg-white p-8 shadow-sm">
              <div className="mb-4 text-2xl font-black text-[var(--color-primary)]">
                02
              </div>
              <h3 className="font-headline text-2xl font-bold">결제 확인</h3>
              <p className="mt-3 text-[var(--color-on-surface-variant)]">
                결제 완료 페이지에서 서버가 결제 결과를 확인하고 구독 상태를 갱신합니다.
              </p>
            </article>
            <article className="rounded-[2rem] bg-white p-8 shadow-sm">
              <div className="mb-4 text-2xl font-black text-[var(--color-primary)]">
                03
              </div>
              <h3 className="font-headline text-2xl font-bold">노트 권한 오픈</h3>
              <p className="mt-3 text-[var(--color-on-surface-variant)]">
                무료 플랜은 결제 페이지로 유도되고, 유료 플랜만 노트 CRUD에 접근할 수 있습니다.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-8 py-24" id="pricing">
        <div className="mb-16 text-center">
          <h2 className="font-headline text-4xl font-extrabold">플랜</h2>
          <p className="mt-4 text-lg text-[var(--color-outline)]">
            무료로 둘러본 뒤 필요할 때 유료 플랜으로 노트 권한을 활성화하세요.
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {pricingPlans.map((plan) => (
            <PricingCard
              cadence={plan.cadence}
              contactId={plan.contactId}
              ctaHref={plan.ctaHref}
              ctaLabel={plan.ctaLabel}
              features={[...plan.features]}
              key={plan.title}
              mostPopular={plan.mostPopular}
              price={plan.price}
              title={plan.title}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
