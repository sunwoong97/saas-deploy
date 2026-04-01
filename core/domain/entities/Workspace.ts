export interface WorkspaceSummary {
  id: string;
  name: string;
  planCode: string;
  role: string;
  subscriptionStatus?: string | null;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
}
