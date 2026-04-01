import { ISubscriptionRepository } from "@/core/application/ports/ISubscriptionRepository";
import { IPaymentAttemptRepository } from "@/core/application/ports/IPaymentAttemptRepository";
import { addMonthsToIsoTimestamp } from "@/core/application/time-zone";
import {
  assertPaymentAttemptAccess,
  assertPaymentAttemptMatchesConfirmation,
  assertPaymentAttemptTransition,
} from "@/core/domain/policies/payment-attempt";
import {
  BillingKeyAuthorizationError,
  BillingKeyPaymentError,
  IBillingAuthorizationGateway,
  IBillingKeyPaymentGateway,
} from "@/core/application/use-cases/TossBilling";

type IssueBillingKeyAndChargeFirstPaymentInput = {
  attemptId: string;
  userId: string;
  workspaceId: string;
  planCode: string;
  authKey: string;
  customerKey: string;
  orderId: string;
  orderName: string;
  amount: number;
  customerEmail?: string;
  customerName?: string;
  intervalMonths?: number;
};

type IssueBillingKeyAndChargeFirstPaymentResult = {
  billing: Record<string, unknown>;
  payment: Record<string, unknown>;
};

function extractFailure(error: unknown) {
  if (
    error instanceof BillingKeyAuthorizationError ||
    error instanceof BillingKeyPaymentError
  ) {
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

  return {
    message: "Billing payment failed",
    rawPayload: { message: "Billing payment failed" },
  };
}

function resolveApprovedAt(payment: Record<string, unknown>) {
  return typeof payment.approvedAt === "string"
    ? payment.approvedAt
    : new Date().toISOString();
}

function extractReceiptUrl(payment: Record<string, unknown>) {
  const receipt = payment.receipt;

  if (
    typeof receipt === "object" &&
    receipt !== null &&
    typeof (receipt as { url?: unknown }).url === "string"
  ) {
    return (receipt as { url: string }).url;
  }

  return null;
}

function assertChargeMatchesAttempt(
  payment: Record<string, unknown>,
  orderId: string,
  amount: number,
) {
  if (typeof payment.orderId === "string" && payment.orderId !== orderId) {
    throw new Error("Billing charge response did not match orderId.");
  }

  if (
    typeof payment.totalAmount === "number" &&
    payment.totalAmount !== amount
  ) {
    throw new Error("Billing charge response did not match amount.");
  }
}

function resolveIssuedBillingData(
  billing: Record<string, unknown>,
  fallbackCustomerKey: string,
) {
  const billingKey =
    typeof billing.billingKey === "string" && billing.billingKey.length > 0
      ? billing.billingKey
      : null;
  const customerKey =
    typeof billing.customerKey === "string" && billing.customerKey.length > 0
      ? billing.customerKey
      : fallbackCustomerKey;

  if (!billingKey) {
    throw new Error("Billing authorization response did not include billingKey.");
  }

  return {
    billingKey,
    customerKey,
  };
}

export class IssueBillingKeyAndChargeFirstPaymentUseCase {
  constructor(
    private billingAuthorizationGateway: IBillingAuthorizationGateway,
    private billingPaymentGateway: IBillingKeyPaymentGateway,
    private subscriptionRepository: ISubscriptionRepository,
    private paymentAttemptRepository: IPaymentAttemptRepository,
  ) {}

  async execute(
    input: IssueBillingKeyAndChargeFirstPaymentInput,
  ): Promise<IssueBillingKeyAndChargeFirstPaymentResult> {
    const attempt = await this.paymentAttemptRepository.getAttemptById(input.attemptId);

    if (!attempt) {
      throw new Error("Payment attempt was not found");
    }

    assertPaymentAttemptAccess(attempt, input.userId);
    assertPaymentAttemptMatchesConfirmation(attempt, {
      workspaceId: input.workspaceId,
      planCode: input.planCode,
      orderId: input.orderId,
      amount: input.amount,
    });
    assertPaymentAttemptTransition(attempt.status, "succeeded");

    let billing: Record<string, unknown>;

    try {
      billing = await this.billingAuthorizationGateway.issueBillingKey({
        authKey: input.authKey,
        customerKey: input.customerKey,
      });
    } catch (error) {
      const failure = extractFailure(error);

      await this.paymentAttemptRepository.updateAttemptStatus({
        attemptId: input.attemptId,
        status: "failed",
        failureCode: failure.code ?? "billing_key_issue_failed",
        failureMessage: failure.message,
        rawPayload: failure.rawPayload,
      });

      throw error;
    }

    const issuedBilling = resolveIssuedBillingData(billing, input.customerKey);
    let payment: Record<string, unknown>;

    try {
      payment = await this.billingPaymentGateway.chargeBillingKey({
        billingKey: issuedBilling.billingKey,
        customerKey: issuedBilling.customerKey,
        orderId: input.orderId,
        orderName: input.orderName,
        amount: input.amount,
        customerEmail: input.customerEmail,
        customerName: input.customerName,
      });
    } catch (error) {
      const failure = extractFailure(error);

      await this.paymentAttemptRepository.updateAttemptStatus({
        attemptId: input.attemptId,
        status: "failed",
        failureCode: failure.code ?? "billing_charge_failed",
        failureMessage: failure.message,
        rawPayload: {
          billing,
          payment: failure.rawPayload,
        },
      });

      throw error;
    }

    assertChargeMatchesAttempt(payment, input.orderId, input.amount);

    const approvedAt = resolveApprovedAt(payment);
    const currentPeriodStart = approvedAt;
    const currentPeriodEnd = addMonthsToIsoTimestamp(
      currentPeriodStart,
      input.intervalMonths ?? 1,
    );

    await this.paymentAttemptRepository.updateAttemptStatus({
      attemptId: input.attemptId,
      status: "succeeded",
      paymentKey:
        typeof payment.paymentKey === "string" ? payment.paymentKey : undefined,
      rawPayload: {
        billing,
        payment,
      },
    });

    await this.subscriptionRepository.updateSubscription(
      input.workspaceId,
      input.planCode,
      "active",
      {
        providerCustomerId:
          issuedBilling.customerKey,
        providerSubscriptionId: issuedBilling.billingKey,
        currentPeriodStart,
        currentPeriodEnd,
        metadata: {
          billingKey: issuedBilling.billingKey,
          customerKey: issuedBilling.customerKey,
          orderName: input.orderName,
          amount: input.amount,
          currency:
            typeof payment.currency === "string"
              ? payment.currency.toUpperCase()
              : "KRW",
          intervalMonths: input.intervalMonths ?? 1,
          billingAuthPayload: billing,
          lastPaymentKey: payment.paymentKey,
          lastApprovedAt: approvedAt,
        },
        invoice: {
          status: "paid",
          amountDue: input.amount,
          amountPaid: input.amount,
          currency:
            typeof payment.currency === "string"
              ? payment.currency
              : "KRW",
          paidAt: approvedAt,
          receiptUrl: extractReceiptUrl(payment),
          providerInvoiceId:
            typeof payment.paymentKey === "string" ? payment.paymentKey : null,
          rawPayload: {
            billing,
            payment,
          },
        },
      },
    );

    return {
      billing,
      payment,
    };
  }
}
