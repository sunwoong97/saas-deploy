import { IWorkspaceRepository } from "@/core/application/ports/IWorkspaceRepository";
import { INoteRepository } from "@/core/application/ports/INoteRepository";
import { assertPaidNoteAccess } from "@/core/domain/policies/note-access";

export class TogglePinnedNoteUseCase {
  constructor(
    private workspaceRepo: IWorkspaceRepository,
    private noteRepo: INoteRepository,
  ) {}

  async execute(userId: string, noteId: string, nextPinnedState: boolean) {
    const context = await this.workspaceRepo.getWorkspaceContext(userId);
    if (!context) {
      throw new Error("Workspace membership was not found");
    }

    assertPaidNoteAccess(context.workspace.planCode);
    await this.noteRepo.togglePinnedNote(
      context.workspace.id,
      noteId,
      nextPinnedState,
    );

    return { ok: true };
  }
}
