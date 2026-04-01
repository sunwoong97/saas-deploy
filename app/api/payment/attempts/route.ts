import { NextResponse } from "next/server";
import { z } from "zod";
import { GetWorkspaceContextUseCase } from "@/core/application/use-cases/GetWorkspaceContext";
import { CreatePaymentAttemptUseCase } from "@/core/application/use-cases/CreatePaymentAttempt";
import { SupabasePaymentAttemptRepository } from "@/core/infrastructure/repositories/SupabasePaymentAttemptRepository";
import { SupabaseWorkspaceRepository } from "@/core/infrastructure/repositories/SupabaseWorkspaceRepository";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/server";

const createPaymentAttemptSchema = z.object({
  workspaceId: z.string().uuid(),
  planCode: z.string().min(1),
  amount: z.number().positive(),
});

export async function POST(request: Request) {
  try {
    const body = createPaymentAttemptSchema.parse(await request.json());
    const supabase = await createRouteHandlerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const workspaceRepository = new SupabaseWorkspaceRepository(user);
    const context = await new GetWorkspaceContextUseCase(
      workspaceRepository,
    ).execute(user.id);

    if (context.workspace.id !== body.workspaceId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const useCase = new CreatePaymentAttemptUseCase(
      new SupabasePaymentAttemptRepository(),
    );
    const attempt = await useCase.execute({
      workspaceId: body.workspaceId,
      initiatedByUserId: user.id,
      planCode: body.planCode,
      amount: body.amount,
    });

    return NextResponse.json(attempt);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request body", issues: error.flatten() },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to create payment attempt",
      },
      { status: 500 },
    );
  }
}
