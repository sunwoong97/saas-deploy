import {
  addMonthsToIsoTimestamp,
  getCompactLocalDateKey,
  getLocalDateKey,
  isDateOnLocalDay,
} from "@/core/application/time-zone";
import {
  BillingKeyPaymentError,
  type ChargeBillingKeyResult,
  type IBillingKeyPaymentGateway,
  TossBillingKeyPaymentGateway,
} from "@/core/application/use-cases/TossBilling";
import {
  type IRecurringBillingRepository,
  type RecurringBillingSubscription,
} from "@/core/application/ports/IRecurringBillingRepository";

type ChargeDueBillingKeysInput = {
  date?: Date;
  timeZone?: string;
};

type ChargeDueBillingKeysResultItem = {
  subscriptionId: string;
  workspaceId: string;
  orderId: string;
  status: "charged" | "failed" | "skipped";
  paymentKey?: string;
  message?: string;
};

type ChargeDueBillingKeysResult = {
  processedDate: string;
  timeZone: string;
  totalDueCount: number;
  chargedCount: number;
  failedCount: number;
  skippedCount: number;
  results: ChargeDueBillingKeysResultItem[];
};

type BillingFailureDetails = {
  code?: string;
  message: string;
  rawPayload: Record<string, unknown>;
};


function buildRecurringBillingOrderId(
  subscriptionId: string,
  billingDate: Date,
  timeZone: string,
) {
  const dateKey = getCompactLocalDateKey(billingDate, timeZone);
  const sanitizedSubscriptionId = subscriptionId.replaceAll("-", "").slice(0, 32);

  return `sub_${sanitizedSubscriptionId}_${dateKey}`;
}

function resolveApprovedAt(result: ChargeBillingKeyResult) {
  return typeof result.approvedAt === "string"
    ? result.approvedAt
    : new Date().toISOString();
}

function extractReceiptUrl(result: ChargeBillingKeyResult) {
  if (
    typeof result.receipt === "object" &&
    result.receipt !== null &&
    typeof result.receipt.url === "string"
  ) {
    return result.receipt.url;
  }

  return null;
}

function extractFailureDetails(error: unknown): BillingFailureDetails {
  if (error instanceof BillingKeyPaymentError) {
    return {
      code: error.code,
      message: error.message,
      rawPayload: error.rawPayload ?? { message: error.message },
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      rawPayload: { message: error.message },
    };
  }

  if (typeof error === "object" && error !== null) {
    return {
      message: "Billing key payment failed",
      rawPayload: error as Record<string, unknown>,
    };
  }

  return {
    message: "Billing key payment failed",
    rawPayload: { message: "Billing key payment failed" },
  };
}

function assertGatewayResponseMatchesCharge(
  result: ChargeBillingKeyResult,
  orderId: string,
  amount: number,
) {
  if (typeof result.orderId === "string" && result.orderId !== orderId) {
    throw new Error("Billing gateway response returned a different orderId.");
  }

  if (typeof result.totalAmount === "number" && result.totalAmount !== amount) {
    throw new Error("Billing gateway response returned a different amount.");
  }
}

function toChargeFailurePayload(target: RecurringBillingSubscription, message: string) {
  return {
    subscriptionId: target.subscriptionId,
    workspaceId: target.workspaceId,
    message,
  };
}

export class ChargeDueBillingKeysUseCase {
  constructor(
    private billingGateway: IBillingKeyPaymentGateway,
    private billingRepository: IRecurringBillingRepository,
  ) {}

  async execute(
    input: ChargeDueBillingKeysInput = {},
  ): Promise<ChargeDueBillingKeysResult> {
    const date = input.date ?? new Date();
    const timeZone = input.timeZone ?? "Asia/Seoul";
    const [subscriptions, paidSubscriptionIds] = await Promise.all([
      this.billingRepository.listBillableSubscriptions(),
      this.billingRepository.listPaidSubscriptionIdsForDate({ date, timeZone }),
    ]);
    const paidSubscriptionIdSet = new Set(paidSubscriptionIds);
    const dueSubscriptions = subscriptions.filter(
      (subscription) =>
        typeof subscription.currentPeriodEnd === "string" &&
        isDateOnLocalDay(subscription.currentPeriodEnd, date, timeZone),
    );

    const results: ChargeDueBillingKeysResultItem[] = [];
    let chargedCount = 0;
    let failedCount = 0;
    let skippedCount = 0;

    for (const subscription of dueSubscriptions) {
      const billingDate = new Date(subscription.currentPeriodEnd ?? date.toISOString());
      const orderId = buildRecurringBillingOrderId(
        subscription.subscriptionId,
        billingDate,
        timeZone,
      );

      if (paidSubscriptionIdSet.has(subscription.subscriptionId)) {
        skippedCount += 1;
        results.push({
          subscriptionId: subscription.subscriptionId,
          workspaceId: subscription.workspaceId,
          orderId,
          status: "skipped",
          message: "Already paid on the target billing date.",
        });
        continue;
      }

      if (!subscription.billingKey || !subscription.customerKey) {
        const message = "Missing billingKey or customerKey for recurring billing.";

        await this.billingRepository.recordBillingFailure({
          subscriptionId: subscription.subscriptionId,
          workspaceId: subscription.workspaceId,
          orderId,
          amount: subscription.amount,
          currency: subscription.currency,
          failureCode: "missing_billing_configuration",
          failureMessage: message,
          rawPayload: toChargeFailurePayload(subscription, message),
        });

        failedCount += 1;
        results.push({
          subscriptionId: subscription.subscriptionId,
          workspaceId: subscription.workspaceId,
          orderId,
          status: "failed",
          message,
        });
        continue;
      }

      try {
        const chargeResult = await this.billingGateway.chargeBillingKey({
          billingKey: subscription.billingKey,
          customerKey: subscription.customerKey,
          orderId,
          orderName: subscription.orderName,
          amount: subscription.amount,
          customerEmail: subscription.customerEmail ?? undefined,
          customerName: subscription.customerName ?? undefined,
        });

        assertGatewayResponseMatchesCharge(chargeResult, orderId, subscription.amount);

        const approvedAt = resolveApprovedAt(chargeResult);
        const nextPeriodStart = subscription.currentPeriodEnd ?? approvedAt;
        const nextPeriodEnd = addMonthsToIsoTimestamp(
          nextPeriodStart,
          subscription.intervalMonths,
        );

        await this.billingRepository.recordBillingSuccess({
          subscriptionId: subscription.subscriptionId,
          workspaceId: subscription.workspaceId,
          planCode: subscription.planCode,
          orderId,
          amount: subscription.amount,
          currency: subscription.currency,
          paidAt: approvedAt,
          nextPeriodStart,
          nextPeriodEnd,
          providerInvoiceId:
            typeof chargeResult.paymentKey === "string"
              ? chargeResult.paymentKey
              : null,
          receiptUrl: extractReceiptUrl(chargeResult),
          rawPayload: chargeResult,
        });

        chargedCount += 1;
        results.push({
          subscriptionId: subscription.subscriptionId,
          workspaceId: subscription.workspaceId,
          orderId,
          status: "charged",
          paymentKey:
            typeof chargeResult.paymentKey === "string"
              ? chargeResult.paymentKey
              : undefined,
        });
      } catch (error) {
        const failureDetails = extractFailureDetails(error);

        await this.billingRepository.recordBillingFailure({
          subscriptionId: subscription.subscriptionId,
          workspaceId: subscription.workspaceId,
          orderId,
          amount: subscription.amount,
          currency: subscription.currency,
          failureCode: failureDetails.code,
          failureMessage: failureDetails.message,
          rawPayload: failureDetails.rawPayload,
        });

        failedCount += 1;
        results.push({
          subscriptionId: subscription.subscriptionId,
          workspaceId: subscription.workspaceId,
          orderId,
          status: "failed",
          message: failureDetails.message,
        });
      }
    }

    return {
      processedDate: getLocalDateKey(date, timeZone),
      timeZone,
      totalDueCount: dueSubscriptions.length,
      chargedCount,
      failedCount,
      skippedCount,
      results,
    };
  }
}
