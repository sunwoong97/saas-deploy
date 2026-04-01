import { IWorkspaceRepository } from "@/core/application/ports/IWorkspaceRepository";
import { INoteRepository } from "@/core/application/ports/INoteRepository";
import { assertPaidNoteAccess } from "@/core/domain/policies/note-access";

export class DeleteNoteUseCase {
  constructor(
    private workspaceRepo: IWorkspaceRepository,
    private noteRepo: INoteRepository,
  ) {}

  async execute(userId: string, noteId: string) {
    const context = await this.workspaceRepo.getWorkspaceContext(userId);
    if (!context) {
      throw new Error("Workspace membership was not found");
    }

    assertPaidNoteAccess(context.workspace.planCode);
    await this.noteRepo.deleteNote(context.workspace.id, noteId);

    return {
      ok: true,
      workspaceId: context.workspace.id,
    };
  }
}
