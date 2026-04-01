import Link from "next/link";
import { PlanBadge } from "@/components/shared/PlanBadge";
import { SectionBadge } from "@/components/shared/SectionBadge";
import { resolvePlanDefinition, type PlanCode } from "@/core/domain/plans";
import { type UserProfile } from "@/core/domain/entities/User";

export type PaymentDoneSummary = {
  planCode: PlanCode;
  amount: number;
  nextBillingDateLabel?: string | null;
  paymentMethodLabel?: string;
  receiptUrl?: string | null;
};

type PaymentDoneContentProps = {
  profile: UserProfile;
  result?: {
    success: boolean;
    error?: string;
    summary?: PaymentDoneSummary;
  };
};

const trustItems = [
  {
    eyebrow: "저장소",
    title: "1TB 확장 저장소",
    icon: "⌘",
  },
  {
    eyebrow: "보안 상태",
    title: "클라우드 백업 보호",
    icon: "✓",
  },
] as const;

export function PaymentDoneContent({
  profile,
  result,
}: PaymentDoneContentProps) {
  const isSuccess = result?.success !== false;
  const summary = result?.summary;
  const planDefinition = resolvePlanDefinition(summary?.planCode);
  const invoiceItems = [
    { label: "결제 상태", value: "승인됨" },
    ...(summary?.nextBillingDateLabel
      ? [{ label: "다음 결제일", value: summary.nextBillingDateLabel }]
      : []),
    {
      label: "결제 수단",
      value: summary?.paymentMethodLabel ?? "토스페이먼츠",
    },
  ] as const;

  return (
    <section className="flex flex-1 items-center justify-center px-4 py-20 sm:px-6">
      <div className="w-full max-w-xl">
        <div className="mb-12 text-center">
          <div
            className={`relative mb-8 inline-flex size-20 items-center justify-center rounded-full ${
              isSuccess ? "bg-[var(--color-primary-container)]/10" : "bg-red-100"
            }`}
          >
            <div
              className={`absolute inset-0 scale-150 rounded-full ${
                isSuccess ? "bg-[var(--color-primary)]/5" : "bg-red-500/5"
              } blur-xl`}
            />
            <span
              aria-hidden="true"
              className={`relative z-10 text-5xl ${
                isSuccess ? "text-[var(--color-primary)]" : "text-red-500"
              }`}
            >
              {isSuccess ? "✓" : "!"}
            </span>
          </div>

          <h1 className="font-headline text-4xl font-extrabold tracking-tight text-[var(--color-on-surface)] md:text-5xl">
            {isSuccess
              ? "결제가 완료되었습니다"
              : "결제 처리 중 오류가 발생했습니다"}
          </h1>
          <p className="mt-4 text-lg font-medium text-[var(--color-on-surface-variant)]">
            {isSuccess
              ? `${profile.display_name}님의 결제가 정상적으로 완료되었습니다.`
              : "결제 확인 과정에서 문제가 발생했습니다. 잠시 후 다시 시도해 주세요."}
          </p>
          {result?.error ? (
            <p className="mt-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm italic text-red-500">
              오류 정보: {result.error}
            </p>
          ) : null}
        </div>

        {isSuccess ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <article className="rounded-[1.5rem] bg-[var(--color-surface-container-lowest)] p-8 shadow-sm md:col-span-2">
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <SectionBadge variant="primary">활성화된 플랜</SectionBadge>
                  <h2 className="mt-2 font-headline text-2xl font-bold text-[var(--color-on-surface)]">
                    <PlanBadge planCode={summary?.planCode ?? "pro"} />
                  </h2>
                </div>
                <div className="text-right">
                  <span className="font-headline text-3xl font-black text-[var(--color-on-surface)]">
                    ₩{(summary?.amount ?? planDefinition.price).toLocaleString()}
                  </span>
                  <span className="block text-sm text-[var(--color-on-surface-variant)]">
                    {planDefinition.cadence}
                  </span>
                </div>
              </div>

              <dl className="space-y-4 border-t border-[color:color-mix(in_srgb,var(--color-outline-variant)_18%,transparent)] pt-6">
                {invoiceItems.map((item) => (
                  <div
                    className="flex items-center justify-between gap-4"
                    key={item.label}
                  >
                    <dt className="font-medium text-[var(--color-on-surface-variant)]">
                      {item.label}
                    </dt>
                    <dd className="text-right font-semibold text-[var(--color-on-surface)]">
                      {item.label === "결제 상태" ? (
                        <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)]/10 px-3 py-1 text-sm font-bold text-[var(--color-primary)]">
                          <span className="size-1.5 rounded-full bg-[var(--color-primary)]" />
                          {item.value}
                        </span>
                      ) : (
                        item.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>

            {trustItems.map((item) => (
              <article
                className="flex items-center gap-4 rounded-[1.5rem] bg-[var(--color-surface-container-low)] p-6"
                key={item.title}
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-white shadow-sm">
                  <span
                    aria-hidden="true"
                    className="text-lg text-[var(--color-primary)]"
                  >
                    {item.icon}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--color-on-surface-variant)]">
                    {item.eyebrow}
                  </p>
                  <p className="font-semibold text-[var(--color-on-surface)]">
                    {item.title}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : null}

        <div className="mt-12 flex flex-col items-center gap-6">
          <Link
            className="landing-primary-button inline-flex w-full items-center justify-center rounded-[1rem] px-12 py-4 text-center text-base md:w-auto"
            href={isSuccess ? "/dashboard" : "/payment"}
          >
            {isSuccess ? "대시보드로 이동하기" : "결제 다시 시도하기"}
          </Link>

          {isSuccess && summary?.receiptUrl ? (
            <a
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)]"
              href={summary.receiptUrl}
              rel="noreferrer"
              target="_blank"
            >
              <span aria-hidden="true">↓</span>
              영수증 보기 및 다운로드
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
