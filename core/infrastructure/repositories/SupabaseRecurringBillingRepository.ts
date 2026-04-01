import {
  type IRecurringBillingRepository,
  type RecordRecurringBillingFailureInput,
  type RecordRecurringBillingSuccessInput,
  type RecurringBillingSubscription,
} from "@/core/application/ports/IRecurringBillingRepository";
import { getUtcDateRangeForLocalDate } from "@/core/application/time-zone";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const DEFAULT_PLAN_AMOUNTS: Record<string, number> = {
  free: 0,
  pro: 2900,
  enterprise: 50000,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(
  record: Record<string, unknown>,
  ...keys: string[]
): string | null {
  for (const key of keys) {
    if (typeof record[key] === "string" && record[key].trim().length > 0) {
      return record[key] as string;
    }
  }

  return null;
}

function readNumber(
  record: Record<string, unknown>,
  ...keys: string[]
): number | null {
  for (const key of keys) {
    const value = record[key];

    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === "string") {
      const parsed = Number(value);

      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }

  return null;
}

function resolvePlanLabel(planCode: string) {
  if (planCode === "enterprise") {
    return "Enterprise";
  }

  if (planCode === "pro") {
    return "Pro";
  }

  return "Starter";
}

function toRecurringBillingSubscription(
  row: Record<string, unknown>,
): RecurringBillingSubscription {
  const metadata = isRecord(row.metadata) ? row.metadata : {};
  const planCode =
    typeof row.plan_code === "string" ? row.plan_code : "free";
  const amount =
    readNumber(
      metadata,
      "amount",
      "amountDue",
      "recurringAmount",
      "monthlyAmount",
    ) ?? DEFAULT_PLAN_AMOUNTS[planCode] ?? 0;
  const currency =
    readString(metadata, "currency", "billingCurrency")?.toUpperCase() ?? "KRW";
  const orderName =
    readString(metadata, "orderName", "billingOrderName") ??
    `Editorial Cloud ${resolvePlanLabel(planCode)}`;
  const intervalMonths =
    readNumber(metadata, "intervalMonths", "billingIntervalMonths") ?? 1;

  return {
    subscriptionId: typeof row.id === "string" ? row.id : "",
    workspaceId: typeof row.workspace_id === "string" ? row.workspace_id : "",
    planCode,
    billingProvider:
      typeof row.billing_provider === "string" ? row.billing_provider : "toss",
    billingKey:
      readString(metadata, "billingKey", "billing_key") ??
      (typeof row.provider_subscription_id === "string"
        ? row.provider_subscription_id
        : null),
    customerKey:
      readString(metadata, "customerKey", "customer_key") ??
      (typeof row.provider_customer_id === "string"
        ? row.provider_customer_id
        : null),
    amount,
    currency,
    orderName,
    customerEmail: readString(metadata, "customerEmail", "customer_email"),
    customerName: readString(metadata, "customerName", "customer_name"),
    currentPeriodStart:
      typeof row.current_period_start === "string" ? row.current_period_start : null,
    currentPeriodEnd:
      typeof row.current_period_end === "string" ? row.current_period_end : null,
    intervalMonths: Math.max(1, Math.trunc(intervalMonths)),
    metadata,
  };
}

export class SupabaseRecurringBillingRepository
  implements IRecurringBillingRepository
{
  async listBillableSubscriptions(): Promise<RecurringBillingSubscription[]> {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("subscriptions")
      .select(
        "id, workspace_id, plan_code, status, billing_provider, provider_customer_id, provider_subscription_id, current_period_start, current_period_end, metadata",
      )
      .eq("billing_provider", "toss")
      .eq("cancel_at_period_end", false)
      .neq("plan_code", "free")
      .not("current_period_end", "is", null)
      .in("status", ["active", "past_due", "trialing"])
      .order("current_period_end", { ascending: true });

    if (error) {
      throw error;
    }

    return (data ?? []).map((row) =>
      toRecurringBillingSubscription(row as Record<string, unknown>),
    );
  }

  async listPaidSubscriptionIdsForDate({
    date,
    timeZone,
  }: {
    date: Date;
    timeZone: string;
  }): Promise<string[]> {
    const supabase = createAdminSupabaseClient();
    const { startIso, endIso } = getUtcDateRangeForLocalDate(date, timeZone);
    const { data, error } = await supabase
      .from("billing_invoices")
      .select("subscription_id")
      .gte("created_at", startIso)
      .lt("created_at", endIso)
      .in("status", ["paid", "succeeded"]);

    if (error) {
      throw error;
    }

    return (data ?? [])
      .map((row) =>
        typeof row.subscription_id === "string" ? row.subscription_id : null,
      )
      .filter((subscriptionId): subscriptionId is string => subscriptionId !== null);
  }

  async recordBillingSuccess(
    input: RecordRecurringBillingSuccessInput,
  ): Promise<void> {
    const supabase = createAdminSupabaseClient();
    const invoicePayload = {
      subscription_id: input.subscriptionId,
      workspace_id: input.workspaceId,
      provider_invoice_id: input.providerInvoiceId ?? null,
      status: "paid",
      amount_due: input.amount,
      amount_paid: input.amount,
      currency: input.currency.toLowerCase(),
      paid_at: input.paidAt,
      receipt_url: input.receiptUrl ?? null,
      raw_payload: {
        orderId: input.orderId,
        ...input.rawPayload,
      },
    };
    const { error: invoiceError } = await supabase
      .from("billing_invoices")
      .insert(invoicePayload);

    if (invoiceError) {
      throw invoiceError;
    }

    const { error: subscriptionError } = await supabase
      .from("subscriptions")
      .update({
        plan_code: input.planCode,
        status: "active",
        current_period_start: input.nextPeriodStart,
        current_period_end: input.nextPeriodEnd,
      })
      .eq("id", input.subscriptionId);

    if (subscriptionError) {
      throw subscriptionError;
    }
  }

  async recordBillingFailure(
    input: RecordRecurringBillingFailureInput,
  ): Promise<void> {
    const supabase = createAdminSupabaseClient();
    const { error: invoiceError } = await supabase.from("billing_invoices").insert({
      subscription_id: input.subscriptionId,
      workspace_id: input.workspaceId,
      status: "failed",
      amount_due: input.amount,
      amount_paid: 0,
      currency: input.currency.toLowerCase(),
      raw_payload: {
        orderId: input.orderId,
        code: input.failureCode,
        message: input.failureMessage,
        ...input.rawPayload,
      },
    });

    if (invoiceError) {
      throw invoiceError;
    }

    const { error: subscriptionError } = await supabase
      .from("subscriptions")
      .update({
        status: "past_due",
      })
      .eq("id", input.subscriptionId);

    if (subscriptionError) {
      throw subscriptionError;
    }
  }
}
