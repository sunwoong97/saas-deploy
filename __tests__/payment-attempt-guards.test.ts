import { describe, expect, it } from "vitest";
import {
  assertPaymentAttemptAccess,
  assertPaymentAttemptMatchesConfirmation,
  assertPaymentAttemptTransition,
  PaymentAttemptAccessDeniedError,
  PaymentAttemptTransitionError,
  PaymentAttemptValidationError,
} from "@/core/domain/policies/payment-attempt";

const attempt = {
  id: "attempt-1",
  orderId: "order_123",
  workspaceId: "workspace-1",
  initiatedByUserId: "user-1",
  planCode: "pro",
  amount: 2900,
  provider: "toss",
  status: "pending" as const,
};

describe("payment attempt guards", () => {
  it("allows valid pending to succeeded transition", () => {
    expect(() =>
      assertPaymentAttemptTransition("pending", "succeeded"),
    ).not.toThrow();
  });

  it("rejects transition from succeeded to failed", () => {
    expect(() =>
      assertPaymentAttemptTransition("succeeded", "failed"),
    ).toThrow(PaymentAttemptTransitionError);
  });

  it("rejects access for another user", () => {
    expect(() => assertPaymentAttemptAccess(attempt, "user-2")).toThrow(
      PaymentAttemptAccessDeniedError,
    );
  });

  it("rejects confirmation payload mismatch", () => {
    expect(() =>
      assertPaymentAttemptMatchesConfirmation(attempt, {
        workspaceId: "workspace-1",
        planCode: "enterprise",
        orderId: "order_123",
        amount: 2900,
      }),
    ).toThrow(PaymentAttemptValidationError);
  });
});
