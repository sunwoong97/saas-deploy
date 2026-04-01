import Link from "next/link";
import { redirect } from "next/navigation";
import { createUseCases } from "@/core/application/di-container";
import { createDevelopmentUser, getCurrentUser } from "@/lib/auth";

export default async function PaymentFailPage({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
} = {}) {
  const currentUser =
    (await getCurrentUser()) ??
    (process.env.NODE_ENV === "development" ? createDevelopmentUser() : null);
  const params = searchParams ? await searchParams : {};

  if (!currentUser) {
    redirect("/auth");
  }

  const attemptId = params.attemptId as string | undefined;
  const code = params.code as string | undefined;
  const message = params.message as string | undefined;

  if (attemptId && currentUser.id !== "test-user-id") {
    await createUseCases(currentUser).updatePaymentAttemptStatusUseCase.execute({
      attemptId,
      userId: currentUser.id,
      status: "failed",
      failureCode: code ?? "payment_failed",
      failureMessage: message ?? "결제가 승인되지 않았습니다.",
      rawPayload: {
        code,
        message,
      },
    });
  }

  return (
    <section className="flex min-h-[calc(100vh-72px)] items-center justify-center px-6 py-16">
      <div className="w-full max-w-xl rounded-[2rem] border border-red-100 bg-white p-10 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-red-500">
          결제 실패
        </p>
        <h1 className="mt-4 font-headline text-4xl font-extrabold text-[var(--color-on-surface)]">
          결제가 완료되지 않았습니다
        </h1>
        <p className="mt-4 text-base leading-7 text-[var(--color-on-surface-variant)]">
          결제 시도는 실패 상태로 저장되었습니다. 내용을 확인한 뒤 다시 시도해 주세요.
        </p>
        {message ? (
          <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            {message}
          </div>
        ) : null}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            className="landing-primary-button inline-flex items-center justify-center rounded-2xl px-6 py-4 text-base"
            href="/payment"
          >
            결제 다시 시도하기
          </Link>
          <Link
            className="inline-flex items-center justify-center rounded-2xl border border-[var(--color-outline-variant)] px-6 py-4 text-base font-semibold text-[var(--color-on-surface)]"
            href="/dashboard"
          >
            대시보드로 돌아가기
          </Link>
        </div>
      </div>
    </section>
  );
}
