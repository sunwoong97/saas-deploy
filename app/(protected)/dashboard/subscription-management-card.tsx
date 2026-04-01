"use client";

import { useActionState, useEffect, useState } from "react";
import {
  cancelSubscriptionAction,
  type CancelSubscriptionActionState,
} from "@/app/(protected)/dashboard/actions";
import { hasPaidPlan } from "@/core/domain/policies/subscription-access";

const initialState: CancelSubscriptionActionState = {
  status: "idle",
};

function formatDate(value?: string | null) {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function SubscriptionManagementCard({
  planCode,
  role,
  cancelAtPeriodEnd,
  currentPeriodEnd,
}: {
  planCode: string;
  role: string;
  cancelAtPeriodEnd?: boolean;
  currentPeriodEnd?: string | null;
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    cancelSubscriptionAction,
    initialState,
  );
  const canManageSubscription = role === "owner" || role === "admin";
  const paidPlan = hasPaidPlan(planCode);
  const formattedEndDate = formatDate(state.accessEndsAt ?? currentPeriodEnd);

  useEffect(() => {
    if (state.status === "success") {
      setIsDialogOpen(false);
    }
  }, [state.status]);

  if (!paidPlan || !canManageSubscription) {
    return null;
  }

  return (
    <>
      <section className="mx-auto mt-8 max-w-6xl rounded-[2rem] border border-[color:color-mix(in_srgb,var(--color-error)_12%,white)] bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(255,247,245,0.98)_100%)] p-8 shadow-[0_20px_44px_rgba(15,23,42,0.06)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 inline-flex rounded-full bg-[color:color-mix(in_srgb,var(--color-error)_10%,white)] px-3 py-1 text-xs font-semibold text-[var(--color-error)]">
              구독 관리
            </p>
            <h3 className="mb-2 font-headline text-2xl font-bold text-[var(--color-on-surface)]">
              {cancelAtPeriodEnd ? "구독 취소가 예약되어 있습니다." : "구독을 종료할 수 있습니다."}
            </h3>
            <p className="text-sm leading-6 text-[var(--color-on-surface-variant)]">
              {cancelAtPeriodEnd
                ? formattedEndDate
                  ? `${formattedEndDate} 전까지는 현재 플랜 권한이 유지되고, 그 이후에는 자동결제가 진행되지 않습니다.`
                  : "현재 플랜 권한은 남은 결제 기간 동안 유지되고, 이후에는 자동결제가 진행되지 않습니다."
                : formattedEndDate
                  ? `지금 취소해도 ${formattedEndDate} 전까지는 계속 사용할 수 있습니다. 확정하면 빌링키가 삭제되어 다음 결제부터는 청구되지 않습니다.`
                  : "지금 취소해도 남은 결제 기간 동안은 계속 사용할 수 있습니다. 확정하면 빌링키가 삭제되어 다음 결제부터는 청구되지 않습니다."}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            {formattedEndDate ? (
              <p className="text-sm font-medium text-[var(--color-on-surface)]">
                사용 가능 기한: {formattedEndDate}
              </p>
            ) : null}
            <button
              className="rounded-xl border border-[color:color-mix(in_srgb,var(--color-error)_28%,white)] px-5 py-3 text-sm font-semibold text-[var(--color-error)] transition-colors hover:bg-[color:color-mix(in_srgb,var(--color-error)_7%,white)] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={cancelAtPeriodEnd || pending}
              onClick={() => setIsDialogOpen(true)}
              type="button"
            >
              {cancelAtPeriodEnd ? "취소 예약됨" : "구독 취소"}
            </button>
          </div>
        </div>

        {state.message ? (
          <p
            aria-live="polite"
            className={`mt-5 rounded-2xl border px-4 py-3 text-sm ${
              state.status === "success"
                ? "border-[color:color-mix(in_srgb,var(--color-primary)_18%,white)] bg-[color:color-mix(in_srgb,var(--color-primary)_8%,white)] text-[var(--color-primary)]"
                : "border-[color:color-mix(in_srgb,var(--color-error)_20%,white)] bg-[color:color-mix(in_srgb,var(--color-error)_8%,white)] text-[var(--color-error)]"
            }`}
          >
            {state.message}
          </p>
        ) : null}
      </section>

      {isDialogOpen ? (
        <div
          aria-labelledby="subscription-cancel-title"
          aria-modal="true"
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 px-4"
          role="dialog"
        >
          <div className="w-full max-w-lg rounded-[2rem] bg-white p-8 shadow-[0_32px_80px_rgba(15,23,42,0.24)]">
            <h4
              className="mb-3 font-headline text-2xl font-bold text-[var(--color-on-surface)]"
              id="subscription-cancel-title"
            >
              정말로 구독을 취소하시겠어요?
            </h4>
            <p className="text-sm leading-6 text-[var(--color-on-surface-variant)]">
              {formattedEndDate
                ? `${formattedEndDate} 전까지는 계속 사용할 수 있지만, 지금 확정하면 빌링키가 삭제되어 다음 결제는 진행되지 않습니다.`
                : "지금 확정하면 빌링키가 삭제되어 다음 결제는 진행되지 않습니다. 남은 결제 기간 동안의 권한은 유지됩니다."}
            </p>

            <form action={formAction} className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                className="rounded-xl border border-[var(--color-outline-variant)] px-5 py-3 text-sm font-semibold text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-container-low)] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={pending}
                onClick={() => setIsDialogOpen(false)}
                type="button"
              >
                계속 사용하기
              </button>
              <button
                className="rounded-xl bg-[var(--color-error)] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={pending}
                type="submit"
              >
                {pending ? "취소 처리 중..." : "구독 취소 확정"}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
