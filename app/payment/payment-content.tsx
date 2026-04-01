"use client";

import { useEffect, useState } from "react";
import { loadTossPayments } from "@tosspayments/tosspayments-sdk";
import { FeatureCheckItem } from "@/components/shared/FeatureCheckItem";
import { SectionBadge } from "@/components/shared/SectionBadge";
import { type UserProfile } from "@/core/domain/entities/User";
import { type WorkspaceSummary } from "@/core/domain/entities/Workspace";

type PaymentContentProps = {
  profile: UserProfile;
  workspace: WorkspaceSummary;
};

type PlanId = "free" | "pro" | "enterprise";

type PaymentClientLike = {
  requestBillingAuth(input: {
    method: "CARD";
    successUrl: string;
    failUrl: string;
    orderName?: string;
    customerEmail?: string;
    customerName?: string;
    flowMode?: "DEFAULT" | "DIRECT";
    windowTarget?: "self" | "iframe";
  }): Promise<void>;
};

type PaymentAttemptResponse = {
  id: string;
  orderId: string;
  status: "pending";
};

type PaymentErrorState = {
  message: string;
  code?: string;
};

const clientKey =
  process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY ??
  "test_ck_D53pQdR48qqP96G0n6L18zXMG03V";

const plans = [
  {
    id: "free" as const,
    name: "Starter",
    price: 0,
    priceLabel: "무료",
    cadence: "/ 월",
    description: "기본 문서 정리와 초안 관리를 위한 시작 플랜입니다.",
    features: ["로컬 초안 저장", "기본 편집 도구", "기기 2대 동기화"],
    featured: false,
  },
  {
    id: "pro" as const,
    name: "Pro",
    price: 2900,
    priceLabel: "₩2,900",
    cadence: "/ 월",
    description:
      "결제 완료 직후 노트 조회, 생성, 수정, 삭제 권한이 즉시 열리는 메인 플랜입니다.",
    features: [
      "노트 조회, 생성, 수정, 삭제",
      "모든 기기 동기화",
      "AI 요약 및 추천",
      "10GB 클라우드 저장소",
    ],
    featured: true,
  },
  {
    id: "enterprise" as const,
    name: "Enterprise",
    price: 50000,
    priceLabel: "₩50,000",
    cadence: "/ 사용자",
    description: "보안, 권한, 운영 관리가 중요한 조직을 위한 플랜입니다.",
    features: ["실시간 공동 편집", "SSO 및 세분화 권한", "감사 로그", "전용 지원"],
    featured: false,
  },
] as const;

function toAttemptStatus(code?: string) {
  if (!code) {
    return "failed" as const;
  }

  const upperCode = code.toUpperCase();
  if (upperCode.includes("CANCEL") || upperCode.includes("REJECT")) {
    return "cancelled" as const;
  }

  return "failed" as const;
}

function extractPaymentError(error: unknown): PaymentErrorState {
  if (error instanceof Error) {
    const payload = error as Error & { code?: string };
    return {
      code: typeof payload.code === "string" ? payload.code : undefined,
      message: payload.message || "알 수 없는 오류가 발생했습니다.",
    };
  }

  if (typeof error === "object" && error !== null) {
    const payload = error as Record<string, unknown>;
    return {
      code: typeof payload.code === "string" ? payload.code : undefined,
      message:
        typeof payload.message === "string"
          ? payload.message
          : JSON.stringify(payload),
    };
  }

  return {
    message: "알 수 없는 오류가 발생했습니다.",
  };
}

export function PaymentContent({ profile, workspace }: PaymentContentProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>("pro");
  const [paymentClient, setPaymentClient] = useState<PaymentClientLike | null>(
    null,
  );
  const [paymentError, setPaymentError] = useState<PaymentErrorState | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let disposed = false;

    async function initPaymentClient() {
      try {
        setPaymentError(null);
        const tossPayments = await loadTossPayments(clientKey);
        const client = tossPayments.payment({
          customerKey: profile.id || "guest_checkout_user",
        }) as unknown as PaymentClientLike;

        if (!disposed) {
          setPaymentClient(client);
        }
      } catch (error) {
        if (!disposed) {
          setPaymentError(extractPaymentError(error));
        }
      }
    }

    void initPaymentClient();

    return () => {
      disposed = true;
    };
  }, [profile.id]);

  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId) ?? plans[1];
  const safeCustomerName =
    typeof profile.display_name === "string" &&
    profile.display_name.trim().length > 0 &&
    !/[?]{3,}/.test(profile.display_name)
      ? profile.display_name
      : profile.email?.split("@")[0] ?? "사용자";

  const updateAttemptStatus = async (
    attemptId: string,
    body: {
      status: "cancelled" | "failed" | "succeeded";
      paymentKey?: string;
      failureCode?: string;
      failureMessage?: string;
      rawPayload?: Record<string, unknown>;
    },
  ) => {
    await fetch(`/api/payment/attempts/${attemptId}/status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  };

  const createPaymentAttempt = async (): Promise<PaymentAttemptResponse> => {
    const response = await fetch("/api/payment/attempts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        workspaceId: workspace.id,
        planCode: selectedPlan.id,
        amount: selectedPlan.price,
      }),
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      throw new Error(payload.error ?? "Failed to create payment attempt");
    }

    return (await response.json()) as PaymentAttemptResponse;
  };

  const handlePayment = async () => {
    if (!paymentClient || selectedPlanId === "free") {
      return;
    }

    setPaymentError(null);
    setIsSubmitting(true);

    let attempt: PaymentAttemptResponse | null = null;

    try {
      attempt = await createPaymentAttempt();

      await paymentClient.requestBillingAuth({
        method: "CARD",
        flowMode: "DEFAULT",
        windowTarget: "self",
        orderName: `Editorial Cloud ${selectedPlan.name} 플랜`,
        customerName: safeCustomerName,
        customerEmail: profile.email ?? undefined,
        successUrl: `${window.location.origin}/payment/done?attemptId=${attempt.id}&workspaceId=${workspace.id}&planCode=${selectedPlanId}&orderId=${attempt.orderId}&amount=${selectedPlan.price}`,
        failUrl: `${window.location.origin}/payment/fail?attemptId=${attempt.id}&workspaceId=${workspace.id}&planCode=${selectedPlanId}`,
      });
    } catch (error) {
      const resolvedError = extractPaymentError(error);

      if (attempt) {
        void updateAttemptStatus(attempt.id, {
          status: toAttemptStatus(resolvedError.code),
          failureCode: resolvedError.code ?? "request_failed",
          failureMessage: resolvedError.message,
          rawPayload:
            typeof error === "object" && error !== null
              ? (error as Record<string, unknown>)
              : { message: resolvedError.message },
        });
      }

      setPaymentError(resolvedError);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="payment-shell min-h-full">
      <section className="payment-hero mx-auto w-full max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,420px)] lg:items-start">
          <div>
            <div className="flex items-center gap-2">
              <SectionBadge>
                월간 결제
                <span className="ml-2 rounded-full bg-[var(--color-primary-fixed)] px-2 py-1 text-[10px] tracking-[0.12em]">
                  NOTE ACCESS
                </span>
              </SectionBadge>
            </div>
            <h1 className="mt-6 max-w-3xl font-headline text-5xl font-extrabold tracking-tight text-[var(--color-on-surface)] md:text-6xl">
              결제가 완료되면
              <br />
              노트 권한이 열립니다
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--color-on-surface-variant)]">
              Editorial Cloud는 유료 플랜에서만 노트 조회, 생성, 수정, 삭제를 허용합니다.
              결제 상태는 시도, 취소, 실패, 성공으로 모두 기록되며 성공 즉시 현재 워크스페이스가 업그레이드됩니다.
            </p>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {plans.map((plan) => (
                <article
                  className={`relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[2rem] border p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                    selectedPlanId === plan.id
                      ? "border-[var(--color-primary)] bg-white ring-2 ring-[var(--color-primary)]/20"
                      : "border-white/70 bg-white/82 opacity-80"
                  }`}
                  key={plan.id}
                  onClick={() => setSelectedPlanId(plan.id)}
                >
                  {plan.featured ? (
                    <SectionBadge variant="primary">추천</SectionBadge>
                  ) : null}

                  <div>
                    <h2 className="font-headline text-2xl font-bold text-[var(--color-on-surface)]">
                      {plan.name}
                    </h2>
                    <p className="mt-3 min-h-12 text-sm leading-6 text-[var(--color-on-surface-variant)]">
                      {plan.description}
                    </p>
                  </div>

                  <div className="mt-8">
                    <span className="font-headline text-4xl font-extrabold tracking-tight">
                      {plan.priceLabel}
                    </span>
                    <span className="ml-2 text-sm text-[var(--color-on-surface-variant)]">
                      {plan.cadence}
                    </span>
                  </div>

                  <ul className="mt-8 flex flex-1 flex-col gap-3 text-sm text-[var(--color-on-surface)]">
                    {plan.features.map((feature) => (
                      <li key={feature}>
                        <FeatureCheckItem label={feature} />
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>

          <aside className="payment-profile-panel sticky top-24 rounded-[2rem] border border-white/70 bg-white/78 p-6 shadow-[0_30px_80px_rgba(0,67,200,0.10)] backdrop-blur">
            <h3 className="mb-6 font-headline text-xl font-bold">결제 정보 확인</h3>

            <div className="rounded-2xl border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] p-4 text-sm text-[var(--color-on-surface-variant)]">
              테스트 환경에서는 토스 결제창이 새 창 또는 리다이렉트 방식으로 열립니다.
            </div>

            <dl className="mt-6 space-y-4 border-t border-[var(--color-outline-variant)] pt-6 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--color-on-surface-variant)]">
                  워크스페이스
                </dt>
                <dd className="text-right font-semibold">{workspace.name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--color-on-surface-variant)]">선택한 플랜</dt>
                <dd className="text-right font-semibold">{selectedPlan.name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--color-on-surface-variant)]">담당자</dt>
                <dd className="text-right font-semibold">{profile.display_name}</dd>
              </div>
              <div className="flex justify-between gap-4 text-lg">
                <dt className="font-bold text-[var(--color-on-surface)]">
                  최종 결제 금액
                </dt>
                <dd className="text-right font-bold text-[var(--color-primary)]">
                  ₩{selectedPlan.price.toLocaleString()}
                </dd>
              </div>
            </dl>

            <button
              className="landing-primary-button mt-8 flex w-full items-center justify-center rounded-2xl px-5 py-4 text-base font-bold shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!paymentClient || selectedPlanId === "free" || isSubmitting}
              onClick={() => {
                void handlePayment();
              }}
              type="button"
            >
              {selectedPlanId === "free"
                ? "Starter 플랜은 결제가 필요하지 않습니다"
                : isSubmitting
                  ? "결제 준비 중..."
                  : "안전하게 결제하기"}
            </button>
            {paymentError ? (
              <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                <p>{paymentError.message}</p>
                {paymentError.code ? (
                  <p className="mt-1 text-xs opacity-80">
                    code: {paymentError.code}
                  </p>
                ) : null}
              </div>
            ) : null}
            <p className="mt-4 text-center text-xs text-[var(--color-on-surface-variant)]">
              결제 시도는 모두 기록되며, 성공한 결제만 현재 워크스페이스의 노트 권한을 활성화합니다.
            </p>
          </aside>
        </div>
      </section>
    </div>
  );
}
