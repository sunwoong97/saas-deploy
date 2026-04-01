import { redirect } from "next/navigation";
import { PaymentDoneContent } from "@/app/payment/done/payment-done-content";
import { type UserProfile } from "@/core/domain/entities/User";
import { createDevelopmentUser, getCurrentUser } from "@/lib/auth";

function deriveDisplayName(user: Awaited<ReturnType<typeof getCurrentUser>>) {
  if (!user) {
    return "테스트 사용자";
  }

  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  const nameCandidates = [
    metadata?.display_name,
    metadata?.full_name,
    metadata?.name,
    user.email?.split("@")[0],
  ];

  const resolvedName = nameCandidates.find(
    (value): value is string =>
      typeof value === "string" && value.trim().length > 0,
  );

  if (!resolvedName) {
    return "사용자";
  }

  const normalized = resolvedName.trim();

  if (
    normalized.includes("???") ||
    normalized.includes("\uFFFD") ||
    /^[?()\s]+$/.test(normalized)
  ) {
    return user.email?.split("@")[0] ?? "사용자";
  }

  return normalized;
}

function toProfile(
  user: Awaited<ReturnType<typeof getCurrentUser>>,
): UserProfile {
  return {
    id: user?.id ?? "dev-id",
    display_name: deriveDisplayName(user),
    email: user?.email ?? "test@editorial.cloud",
    avatar_url: null,
  };
}

function getPlanBillingDetails(planCode?: string) {
  if (planCode === "enterprise") {
    return {
      amount: 50000,
      orderName: "Editorial Cloud Enterprise",
    };
  }

  return {
    amount: 2900,
    orderName: "Editorial Cloud Pro",
  };
}

export default async function PaymentDonePage({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
} = {}) {
  const currentUser =
    (await getCurrentUser()) ??
    (process.env.NODE_ENV === "development" ? createDevelopmentUser() : null);
  const params = searchParams ? await searchParams : {};

  const attemptId = params.attemptId as string | undefined;
  const authKey = params.authKey as string | undefined;
  const customerKey = params.customerKey as string | undefined;
  const paymentKey = params.paymentKey as string | undefined;
  const orderId = params.orderId as string | undefined;
  const planCode = params.planCode as string | undefined;
  const planDetails = getPlanBillingDetails(planCode);
  const requestedAmount = params.amount ? Number(params.amount) : planDetails.amount;
  const amount = Number.isFinite(requestedAmount)
    ? requestedAmount
    : planDetails.amount;
  const workspaceId = params.workspaceId as string | undefined;

  let confirmResult: { success: boolean; error?: string } | null = null;

  if (currentUser && attemptId && currentUser.id !== "test-user-id") {
    try {
      const { createUseCases } = await import("@/core/application/di-container");
      const {
        confirmPaymentUseCase,
        getPaymentAttemptUseCase,
        issueBillingKeyAndChargeFirstPaymentUseCase,
      } = createUseCases(currentUser);

      if (attemptId) {
        const existingAttempt = await getPaymentAttemptUseCase.execute(
          attemptId,
          currentUser.id,
        );

        if (existingAttempt?.status === "succeeded") {
          confirmResult = { success: true };
        }
      }

      if (
        !confirmResult &&
        attemptId &&
        authKey &&
        customerKey &&
        orderId &&
        amount &&
        workspaceId &&
        planCode
      ) {
        await issueBillingKeyAndChargeFirstPaymentUseCase.execute({
          attemptId,
          userId: currentUser.id,
          workspaceId,
          planCode,
          authKey,
          customerKey,
          orderId,
          orderName: planDetails.orderName,
          amount,
          customerEmail: currentUser.email ?? undefined,
          customerName: deriveDisplayName(currentUser),
        });
        confirmResult = { success: true };
      }

      if (
        !confirmResult &&
        attemptId &&
        paymentKey &&
        orderId &&
        amount &&
        workspaceId &&
        planCode
      ) {
        const result = await confirmPaymentUseCase.execute({
          attemptId,
          userId: currentUser.id,
          paymentKey,
          orderId,
          amount,
          workspaceId,
          planCode,
        });
        confirmResult = { success: result.success !== false };
      }
    } catch (error) {
      confirmResult = {
        success: false,
        error:
          error instanceof Error ? error.message : "결제 확인에 실패했습니다.",
      };
    }
  }

  if (!currentUser) {
    redirect("/auth");
    return null;
  }

  return (
    <PaymentDoneContent
      profile={toProfile(currentUser)}
      result={confirmResult ?? { success: true }}
    />
  );
}
