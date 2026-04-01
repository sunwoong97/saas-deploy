import {
  type PaymentAttempt,
  type PaymentAttemptStatus,
} from "@/core/domain/entities/PaymentAttempt";

export type CreatePaymentAttemptInput = {
  workspaceId: string;
  initiatedByUserId: string;
  planCode: string;
  amount: number;
  provider: string;
  status: PaymentAttemptStatus;
  orderId: string;
};

export type UpdatePaymentAttemptStatusInput = {
  attemptId: string;
  status: PaymentAttemptStatus;
  paymentKey?: string;
  failureCode?: string;
  failureMessage?: string;
  rawPayload?: Record<string, unknown>;
};

export interface IPaymentAttemptRepository {
  createAttempt(input: CreatePaymentAttemptInput): Promise<PaymentAttempt>;
  getAttemptById(attemptId: string): Promise<PaymentAttempt | null>;
  updateAttemptStatus(input: UpdatePaymentAttemptStatusInput): Promise<void>;
}
