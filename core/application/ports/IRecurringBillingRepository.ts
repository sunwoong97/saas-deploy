export type RecurringBillingSubscription = {
  subscriptionId: string;
  workspaceId: string;
  planCode: string;
  billingProvider: string;
  billingKey?: string | null;
  customerKey?: string | null;
  amount: number;
  currency: string;
  orderName: string;
  customerEmail?: string | null;
  customerName?: string | null;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
  intervalMonths: number;
  metadata: Record<string, unknown>;
};

export type ListPaidSubscriptionIdsForDateInput = {
  date: Date;
  timeZone: string;
};

export type RecordRecurringBillingSuccessInput = {
  subscriptionId: string;
  workspaceId: string;
  planCode: string;
  orderId: string;
  amount: number;
  currency: string;
  paidAt: string;
  nextPeriodStart: string;
  nextPeriodEnd: string;
  providerInvoiceId?: string | null;
  receiptUrl?: string | null;
  rawPayload: Record<string, unknown>;
};

export type RecordRecurringBillingFailureInput = {
  subscriptionId: string;
  workspaceId: string;
  orderId: string;
  amount: number;
  currency: string;
  failureCode?: string;
  failureMessage: string;
  rawPayload: Record<string, unknown>;
};

export interface IRecurringBillingRepository {
  listBillableSubscriptions(): Promise<RecurringBillingSubscription[]>;
  listPaidSubscriptionIdsForDate(
    input: ListPaidSubscriptionIdsForDateInput,
  ): Promise<string[]>;
  recordBillingSuccess(input: RecordRecurringBillingSuccessInput): Promise<void>;
  recordBillingFailure(input: RecordRecurringBillingFailureInput): Promise<void>;
}
