export type SubscriptionInvoiceInput = {
  status: string;
  amountDue: number;
  amountPaid: number;
  currency: string;
  paidAt?: string;
  receiptUrl?: string | null;
  providerInvoiceId?: string | null;
  rawPayload?: Record<string, unknown>;
};

export type SubscriptionDetails = {
  id: string;
  workspaceId: string;
  planCode: string;
  status: string;
  cancelAtPeriodEnd: boolean;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
  providerCustomerId?: string | null;
  providerSubscriptionId?: string | null;
  billingKey?: string | null;
  customerKey?: string | null;
  metadata: Record<string, unknown>;
};

export type UpdateSubscriptionOptions = {
  providerCustomerId?: string | null;
  providerSubscriptionId?: string | null;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
  metadata?: Record<string, unknown>;
  invoice?: SubscriptionInvoiceInput;
};

export type CancelSubscriptionAtPeriodEndInput = {
  subscriptionId: string;
  metadata?: Record<string, unknown>;
};

export interface ISubscriptionRepository {
  getLatestSubscription(workspaceId: string): Promise<SubscriptionDetails | null>;
  updateSubscription(
    workspaceId: string,
    planCode: string,
    status: string,
    options?: UpdateSubscriptionOptions,
  ): Promise<void>;
  cancelSubscriptionAtPeriodEnd(
    input: CancelSubscriptionAtPeriodEndInput,
  ): Promise<void>;
}
