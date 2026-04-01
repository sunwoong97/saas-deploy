import {
  type CancelSubscriptionAtPeriodEndInput,
  type ISubscriptionRepository,
  type SubscriptionDetails,
  type UpdateSubscriptionOptions,
} from "@/core/application/ports/ISubscriptionRepository";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/server";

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

function assignIfDefined(
  target: Record<string, unknown>,
  key: string,
  value: unknown,
) {
  if (value !== undefined) {
    target[key] = value;
  }
}

function toSubscriptionDetails(
  row: Record<string, unknown>,
): SubscriptionDetails {
  const metadata = isRecord(row.metadata) ? row.metadata : {};

  return {
    id: typeof row.id === "string" ? row.id : "",
    workspaceId: typeof row.workspace_id === "string" ? row.workspace_id : "",
    planCode: typeof row.plan_code === "string" ? row.plan_code : "free",
    status: typeof row.status === "string" ? row.status : "inactive",
    cancelAtPeriodEnd: row.cancel_at_period_end === true,
    currentPeriodStart:
      typeof row.current_period_start === "string" ? row.current_period_start : null,
    currentPeriodEnd:
      typeof row.current_period_end === "string" ? row.current_period_end : null,
    providerCustomerId:
      typeof row.provider_customer_id === "string"
        ? row.provider_customer_id
        : null,
    providerSubscriptionId:
      typeof row.provider_subscription_id === "string"
        ? row.provider_subscription_id
        : null,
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
    metadata,
  };
}

export class SupabaseSubscriptionRepository
  implements ISubscriptionRepository
{
  async getLatestSubscription(
    workspaceId: string,
  ): Promise<SubscriptionDetails | null> {
    const supabase = await createRouteHandlerSupabaseClient();
    const { data, error } = await supabase
      .from("subscriptions")
      .select(
        "id, workspace_id, plan_code, status, cancel_at_period_end, current_period_start, current_period_end, provider_customer_id, provider_subscription_id, metadata",
      )
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    return toSubscriptionDetails(data as Record<string, unknown>);
  }

  async updateSubscription(
    workspaceId: string,
    planCode: string,
    status: string,
    options?: UpdateSubscriptionOptions,
  ): Promise<void> {
    const supabase = await createRouteHandlerSupabaseClient();

    const { error: workspaceError } = await supabase
      .from("workspaces")
      .update({ plan_code: planCode })
      .eq("id", workspaceId);

    if (workspaceError) {
      throw workspaceError;
    }

    const { data: existingSubscription, error: selectError } = await supabase
      .from("subscriptions")
      .select("id, metadata")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (selectError) {
      throw selectError;
    }

    const mergedMetadata = {
      ...(isRecord(existingSubscription?.metadata) ? existingSubscription.metadata : {}),
      ...(options?.metadata ?? {}),
    };
    const subscriptionPatch: Record<string, unknown> = {
      plan_code: planCode,
      status,
      billing_provider: "toss",
      metadata: mergedMetadata,
      updated_at: new Date().toISOString(),
    };
    assignIfDefined(
      subscriptionPatch,
      "provider_customer_id",
      options?.providerCustomerId,
    );
    assignIfDefined(
      subscriptionPatch,
      "provider_subscription_id",
      options?.providerSubscriptionId,
    );
    assignIfDefined(
      subscriptionPatch,
      "current_period_start",
      options?.currentPeriodStart,
    );
    assignIfDefined(
      subscriptionPatch,
      "current_period_end",
      options?.currentPeriodEnd,
    );

    if (existingSubscription) {
      const { error: updateError } = await supabase
        .from("subscriptions")
        .update(subscriptionPatch)
        .eq("id", existingSubscription.id);

      if (updateError) {
        throw updateError;
      }

      if (options?.invoice) {
        const { error: invoiceError } = await supabase.from("billing_invoices").insert({
          subscription_id: existingSubscription.id,
          workspace_id: workspaceId,
          provider_invoice_id: options.invoice.providerInvoiceId ?? null,
          status: options.invoice.status,
          amount_due: options.invoice.amountDue,
          amount_paid: options.invoice.amountPaid,
          currency: options.invoice.currency.toLowerCase(),
          paid_at: options.invoice.paidAt ?? null,
          receipt_url: options.invoice.receiptUrl ?? null,
          raw_payload: options.invoice.rawPayload ?? {},
        });

        if (invoiceError) {
          throw invoiceError;
        }
      }

      return;
    }

    const { data: insertedSubscription, error: insertError } = await supabase
      .from("subscriptions")
      .insert({
        workspace_id: workspaceId,
        ...subscriptionPatch,
      })
      .select("id")
      .single();

    if (insertError) {
      throw insertError;
    }

    if (options?.invoice && insertedSubscription?.id) {
      const { error: invoiceError } = await supabase.from("billing_invoices").insert({
        subscription_id: insertedSubscription.id,
        workspace_id: workspaceId,
        provider_invoice_id: options.invoice.providerInvoiceId ?? null,
        status: options.invoice.status,
        amount_due: options.invoice.amountDue,
        amount_paid: options.invoice.amountPaid,
        currency: options.invoice.currency.toLowerCase(),
        paid_at: options.invoice.paidAt ?? null,
        receipt_url: options.invoice.receiptUrl ?? null,
        raw_payload: options.invoice.rawPayload ?? {},
      });

      if (invoiceError) {
        throw invoiceError;
      }
    }
  }

  async cancelSubscriptionAtPeriodEnd(
    input: CancelSubscriptionAtPeriodEndInput,
  ): Promise<void> {
    const supabase = await createRouteHandlerSupabaseClient();
    const { error } = await supabase
      .from("subscriptions")
      .update({
        cancel_at_period_end: true,
        provider_subscription_id: null,
        metadata: input.metadata ?? {},
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.subscriptionId);

    if (error) {
      throw error;
    }
  }
}
