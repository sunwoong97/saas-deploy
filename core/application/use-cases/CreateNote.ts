import { IWorkspaceRepository } from "@/core/application/ports/IWorkspaceRepository";
import { INoteRepository } from "@/core/application/ports/INoteRepository";
import { assertPaidNoteAccess } from "@/core/domain/policies/note-access";

export class CreateNoteUseCase {
  constructor(
    private workspaceRepo: IWorkspaceRepository,
    private noteRepo: INoteRepository,
  ) {}

  async execute(userId: string) {
    const context = await this.workspaceRepo.getWorkspaceContext(userId);
    if (!context) {
      throw new Error("Workspace membership was not found");
    }

    assertPaidNoteAccess(context.workspace.planCode);
    const noteId = await this.noteRepo.createNote(context.workspace.id, userId);

    return {
      noteId,
      workspaceId: context.workspace.id,
    };
  }
}
