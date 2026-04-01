import { ISubscriptionRepository } from "@/core/application/ports/ISubscriptionRepository";
import { IPaymentAttemptRepository } from "@/core/application/ports/IPaymentAttemptRepository";
import {
  assertPaymentAttemptAccess,
  assertPaymentAttemptMatchesConfirmation,
  assertPaymentAttemptTransition,
  PaymentAttemptValidationError,
} from "@/core/domain/policies/payment-attempt";

type ConfirmPaymentInput = {
  paymentKey: string;
  orderId: string;
  amount: number;
};

type ConfirmPaymentExecutionInput = ConfirmPaymentInput & {
  attemptId?: string;
  userId?: string;
  workspaceId?: string;
  planCode?: string;
  status?: string;
};

type ConfirmPaymentGatewayResult = {
  success?: boolean;
} & Record<string, unknown>;

export interface IPaymentGateway {
  confirmPayment(
    input: ConfirmPaymentInput,
  ): Promise<ConfirmPaymentGatewayResult>;
}

export class TossPaymentGateway implements IPaymentGateway {
  constructor(private secretKey: string) {}

  async confirmPayment(
    input: ConfirmPaymentInput,
  ): Promise<ConfirmPaymentGatewayResult> {
    const authorization = `Basic ${Buffer.from(`${this.secretKey}:`).toString("base64")}`;

    const response = await fetch(
      "https://api.tosspayments.com/v1/payments/confirm",
      {
        method: "POST",
        headers: {
          Authorization: authorization,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      },
    );

    const payload = (await response.json()) as Record<string, unknown>;

    if (!response.ok) {
      throw new Error(
        typeof payload.message === "string"
          ? payload.message
          : "Payment confirmation failed",
      );
    }

    return {
      success: true,
      ...payload,
    };
  }
}

export class ConfirmPaymentUseCase {
  constructor(
    private paymentGateway: IPaymentGateway,
    private subscriptionRepository?: ISubscriptionRepository,
    private paymentAttemptRepository?: IPaymentAttemptRepository,
  ) {}

  async execute(input: ConfirmPaymentExecutionInput) {
    if (this.paymentAttemptRepository && input.attemptId && input.userId) {
      const attempt = await this.paymentAttemptRepository.getAttemptById(input.attemptId);

      if (!attempt) {
        throw new Error("Payment attempt was not found");
      }

      assertPaymentAttemptAccess(attempt, input.userId);

      if (input.workspaceId && input.planCode) {
        assertPaymentAttemptMatchesConfirmation(attempt, {
          workspaceId: input.workspaceId,
          planCode: input.planCode,
          orderId: input.orderId,
          amount: input.amount,
        });
      }

      assertPaymentAttemptTransition(attempt.status, "succeeded");
    }

    let result: ConfirmPaymentGatewayResult;

    try {
      result = await this.paymentGateway.confirmPayment({
        paymentKey: input.paymentKey,
        orderId: input.orderId,
        amount: input.amount,
      });
    } catch (error) {
      if (this.paymentAttemptRepository && input.attemptId) {
        await this.paymentAttemptRepository.updateAttemptStatus({
          attemptId: input.attemptId,
          status: "failed",
          paymentKey: input.paymentKey,
          failureCode: "confirmation_failed",
          failureMessage:
            error instanceof Error ? error.message : "Payment confirmation failed",
        });
      }

      throw error;
    }

    if (
      (typeof result.orderId === "string" && result.orderId !== input.orderId) ||
      (typeof result.totalAmount === "number" && result.totalAmount !== input.amount)
    ) {
      throw new PaymentAttemptValidationError(
        "Payment gateway response did not match the original payment attempt.",
      );
    }

    if (
      this.subscriptionRepository &&
      input.workspaceId &&
      input.planCode &&
      result.success !== false
    ) {
      await this.subscriptionRepository.updateSubscription(
        input.workspaceId,
        input.planCode,
        input.status ?? "active",
      );
    }

    if (this.paymentAttemptRepository && input.attemptId && result.success !== false) {
      await this.paymentAttemptRepository.updateAttemptStatus({
        attemptId: input.attemptId,
        status: "succeeded",
        paymentKey: input.paymentKey,
        rawPayload: result,
      });
    }

    return result;
  }
}
