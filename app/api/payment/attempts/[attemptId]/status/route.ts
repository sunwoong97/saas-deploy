import { NextResponse } from "next/server";
import { z } from "zod";
import { UpdatePaymentAttemptStatusUseCase } from "@/core/application/use-cases/UpdatePaymentAttemptStatus";
import { SupabasePaymentAttemptRepository } from "@/core/infrastructure/repositories/SupabasePaymentAttemptRepository";
import {
  PaymentAttemptAccessDeniedError,
  PaymentAttemptTransitionError,
} from "@/core/domain/policies/payment-attempt";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/server";

const updatePaymentAttemptSchema = z.object({
  status: z.enum(["cancelled", "failed", "succeeded"]),
  paymentKey: z.string().optional(),
  failureCode: z.string().optional(),
  failureMessage: z.string().optional(),
  rawPayload: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  try {
    const { attemptId } = await context.params;
    const body = updatePaymentAttemptSchema.parse(await request.json());
    const supabase = await createRouteHandlerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const useCase = new UpdatePaymentAttemptStatusUseCase(
      new SupabasePaymentAttemptRepository(),
    );

    await useCase.execute({
      attemptId,
      userId: user.id,
      status: body.status,
      paymentKey: body.paymentKey,
      failureCode: body.failureCode,
      failureMessage: body.failureMessage,
      rawPayload: body.rawPayload,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request body", issues: error.flatten() },
        { status: 400 },
      );
    }

    if (error instanceof PaymentAttemptAccessDeniedError) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    if (error instanceof PaymentAttemptTransitionError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to update payment attempt status",
      },
      { status: 500 },
    );
  }
}
