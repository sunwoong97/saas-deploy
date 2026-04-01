"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createUseCases } from "@/core/application/di-container";
import { NoteAccessDeniedError } from "@/core/domain/policies/note-access";
import { getCurrentUser } from "@/lib/auth";

export async function saveNoteDraft(input: {
  noteId: string;
  title: string;
  content: string;
  tags: string[];
}) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  try {
    const { saveNoteDraftUseCase } = createUseCases(user);
    const result = await saveNoteDraftUseCase.execute(user.id, input);
    revalidatePath("/dashboard");
    revalidatePath(`/notes/${input.noteId}`);
    return result;
  } catch (error) {
    if (error instanceof NoteAccessDeniedError) {
      redirect("/payment?required=notes");
    }

    throw error;
  }
}

export async function togglePinnedNoteAction(
  noteId: string,
  nextPinnedState: boolean,
) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  try {
    const { togglePinnedNoteUseCase } = createUseCases(user);
    const result = await togglePinnedNoteUseCase.execute(
      user.id,
      noteId,
      nextPinnedState,
    );
    revalidatePath("/dashboard");
    revalidatePath(`/notes/${noteId}`);
    return result;
  } catch (error) {
    if (error instanceof NoteAccessDeniedError) {
      redirect("/payment?required=notes");
    }

    throw error;
  }
}

export async function deleteNoteAction(noteId: string) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  try {
    const { deleteNoteUseCase } = createUseCases(user);
    await deleteNoteUseCase.execute(user.id, noteId);
    revalidatePath("/dashboard");
    redirect("/dashboard");
  } catch (error) {
    if (error instanceof NoteAccessDeniedError) {
      redirect("/payment?required=notes");
    }

    throw error;
  }
}
