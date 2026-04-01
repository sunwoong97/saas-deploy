import {
  type CreatePaymentAttemptInput,
  type IPaymentAttemptRepository,
  type UpdatePaymentAttemptStatusInput,
} from "@/core/application/ports/IPaymentAttemptRepository";
import { type PaymentAttempt } from "@/core/domain/entities/PaymentAttempt";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/server";

export class SupabasePaymentAttemptRepository
  implements IPaymentAttemptRepository
{
  async getAttemptById(attemptId: string): Promise<PaymentAttempt | null> {
    const supabase = await createRouteHandlerSupabaseClient();
    const { data, error } = await supabase
      .from("payment_attempts")
      .select(
        "id, order_id, workspace_id, initiated_by_user_id, plan_code, amount, provider, status, payment_key, failure_code, failure_message",
      )
      .eq("id", attemptId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    return {
      id: data.id,
      orderId: data.order_id,
      workspaceId: data.workspace_id,
      initiatedByUserId: data.initiated_by_user_id,
      planCode: data.plan_code,
      amount: data.amount,
      provider: data.provider,
      status: data.status,
      paymentKey: data.payment_key,
      failureCode: data.failure_code,
      failureMessage: data.failure_message,
    };
  }

  async createAttempt(input: CreatePaymentAttemptInput): Promise<PaymentAttempt> {
    const supabase = await createRouteHandlerSupabaseClient();

    const { data, error } = await supabase
      .from("payment_attempts")
      .insert({
        workspace_id: input.workspaceId,
        initiated_by_user_id: input.initiatedByUserId,
        plan_code: input.planCode,
        amount: input.amount,
        provider: input.provider,
        status: input.status,
        order_id: input.orderId,
      })
      .select(
        "id, order_id, workspace_id, initiated_by_user_id, plan_code, amount, provider, status, payment_key, failure_code, failure_message",
      )
      .single();

    if (error) {
      throw error;
    }

    return {
      id: data.id,
      orderId: data.order_id,
      workspaceId: data.workspace_id,
      initiatedByUserId: data.initiated_by_user_id,
      planCode: data.plan_code,
      amount: data.amount,
      provider: data.provider,
      status: data.status,
      paymentKey: data.payment_key,
      failureCode: data.failure_code,
      failureMessage: data.failure_message,
    };
  }

  async updateAttemptStatus(input: UpdatePaymentAttemptStatusInput): Promise<void> {
    const supabase = await createRouteHandlerSupabaseClient();
    const patch: Record<string, unknown> = {
      status: input.status,
      payment_key: input.paymentKey,
      failure_code: input.failureCode,
      failure_message: input.failureMessage,
      raw_payload: input.rawPayload,
    };

    if (input.status === "cancelled") {
      patch.cancelled_at = new Date().toISOString();
    }

    if (input.status === "failed") {
      patch.failed_at = new Date().toISOString();
    }

    if (input.status === "succeeded") {
      patch.succeeded_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from("payment_attempts")
      .update(patch)
      .eq("id", input.attemptId);

    if (error) {
      throw error;
    }
  }
}
