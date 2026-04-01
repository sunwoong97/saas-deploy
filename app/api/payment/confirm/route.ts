import { NextResponse } from "next/server";
import { z } from "zod";
import { GetWorkspaceContextUseCase } from "@/core/application/use-cases/GetWorkspaceContext";
import {
  ConfirmPaymentUseCase,
  TossPaymentGateway,
} from "@/core/application/use-cases/ConfirmPayment";
import { SupabaseWorkspaceRepository } from "@/core/infrastructure/repositories/SupabaseWorkspaceRepository";
import { SupabaseSubscriptionRepository } from "@/core/infrastructure/repositories/SupabaseSubscriptionRepository";
import {
  PaymentAttemptAccessDeniedError,
  PaymentAttemptTransitionError,
  PaymentAttemptValidationError,
} from "@/core/domain/policies/payment-attempt";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/server";

const confirmPaymentSchema = z.object({
  attemptId: z.string().uuid(),
  paymentKey: z.string().min(1),
  orderId: z.string().min(1),
  amount: z.number().positive(),
  workspaceId: z.string().uuid(),
  planCode: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = confirmPaymentSchema.parse(await request.json());
    const supabase = await createRouteHandlerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const workspaceRepository = new SupabaseWorkspaceRepository(user);
    const getWorkspaceContextUseCase = new GetWorkspaceContextUseCase(
      workspaceRepository,
    );
    const context = await getWorkspaceContextUseCase.execute(user.id);

    if (context.workspace.id !== body.workspaceId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const secretKey = process.env.TOSS_SECRET_KEY;

    if (!secretKey) {
      return NextResponse.json(
        { error: "Missing TOSS_SECRET_KEY" },
        { status: 500 },
      );
    }

    const useCase = new ConfirmPaymentUseCase(
      new TossPaymentGateway(secretKey),
      new SupabaseSubscriptionRepository(),
    );

    const result = await useCase.execute({
      ...body,
      userId: user.id,
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Invalid request body",
          issues: error.flatten(),
        },
        { status: 400 },
      );
    }

    if (error instanceof PaymentAttemptAccessDeniedError) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    if (error instanceof PaymentAttemptValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (error instanceof PaymentAttemptTransitionError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Payment confirmation failed",
      },
      { status: 500 },
    );
  }
}
