export type PaymentAttemptStatus =
  | "pending"
  | "cancelled"
  | "failed"
  | "succeeded";

export type PaymentAttempt = {
  id: string;
  orderId: string;
  workspaceId: string;
  initiatedByUserId: string;
  planCode: string;
  amount: number;
  provider: string;
  status: PaymentAttemptStatus;
  paymentKey?: string | null;
  failureCode?: string | null;
  failureMessage?: string | null;
};
