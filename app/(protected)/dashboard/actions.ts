"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createUseCases } from "@/core/application/di-container";
import {
  SubscriptionCancellationNotFoundError,
  SubscriptionCancellationPermissionError,
} from "@/core/application/use-cases/CancelSubscriptionAtPeriodEnd";
import { NoteAccessDeniedError } from "@/core/domain/policies/note-access";
import { getCurrentUser } from "@/lib/auth";

export type CancelSubscriptionActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  accessEndsAt?: string | null;
};

export async function createNoteAction() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  try {
    const { createNoteUseCase } = createUseCases(user);
    const result = await createNoteUseCase.execute(user.id);
    revalidatePath("/dashboard");
    redirect(`/notes/${result.noteId}`);
  } catch (error) {
    if (error instanceof NoteAccessDeniedError) {
      redirect("/payment?required=notes");
    }

    throw error;
  }
}

export async function cancelSubscriptionAction(
  _previousState: CancelSubscriptionActionState,
  _formData: FormData,
): Promise<CancelSubscriptionActionState> {
  const user = await getCurrentUser();

  if (!user) {
    return {
      status: "error",
      message: "로그인이 필요합니다.",
    };
  }

  try {
    const { cancelSubscriptionAtPeriodEndUseCase } = createUseCases(user);
    const result = await cancelSubscriptionAtPeriodEndUseCase.execute(user.id);

    revalidatePath("/dashboard");

    return {
      status: "success",
      message:
        result.status === "already_scheduled"
          ? "이미 구독 취소가 예약되어 있습니다."
          : "구독 취소가 예약되었습니다. 다음 결제일부터는 청구되지 않습니다.",
      accessEndsAt: result.accessEndsAt,
    };
  } catch (error) {
    if (
      error instanceof SubscriptionCancellationPermissionError ||
      error instanceof SubscriptionCancellationNotFoundError
    ) {
      return {
        status: "error",
        message: error.message,
      };
    }

    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "구독 취소 처리 중 오류가 발생했습니다.",
    };
  }
}
