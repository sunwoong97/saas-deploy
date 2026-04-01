import {
  PaymentAttempt,
  PaymentAttemptStatus,
} from "@/core/domain/entities/PaymentAttempt";

const allowedTransitions: Record<PaymentAttemptStatus, PaymentAttemptStatus[]> = {
  pending: ["cancelled", "failed", "succeeded"],
  cancelled: [],
  failed: [],
  succeeded: [],
};

export class PaymentAttemptAccessDeniedError extends Error {
  constructor(message = "You do not have access to this payment attempt.") {
    super(message);
    this.name = "PaymentAttemptAccessDeniedError";
  }
}

export class PaymentAttemptTransitionError extends Error {
  constructor(message = "This payment attempt can no longer change state.") {
    super(message);
    this.name = "PaymentAttemptTransitionError";
  }
}

export class PaymentAttemptValidationError extends Error {
  constructor(
    message = "Payment attempt data did not match the confirmation payload.",
  ) {
    super(message);
    this.name = "PaymentAttemptValidationError";
  }
}

export function assertPaymentAttemptAccess(
  attempt: PaymentAttempt,
  userId: string,
) {
  if (attempt.initiatedByUserId !== userId) {
    throw new PaymentAttemptAccessDeniedError();
  }
}

export function assertPaymentAttemptTransition(
  currentStatus: PaymentAttemptStatus,
  nextStatus: PaymentAttemptStatus,
) {
  if (!allowedTransitions[currentStatus].includes(nextStatus)) {
    throw new PaymentAttemptTransitionError(
      `Cannot change payment attempt from ${currentStatus} to ${nextStatus}.`,
    );
  }
}

export function assertPaymentAttemptMatchesConfirmation(
  attempt: PaymentAttempt,
  input: {
    workspaceId: string;
    planCode: string;
    orderId: string;
    amount: number;
  },
) {
  if (
    attempt.workspaceId !== input.workspaceId ||
    attempt.planCode !== input.planCode ||
    attempt.orderId !== input.orderId ||
    attempt.amount !== input.amount
  ) {
    throw new PaymentAttemptValidationError();
  }
}
