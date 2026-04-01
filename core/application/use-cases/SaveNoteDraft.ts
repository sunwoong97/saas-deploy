import { IWorkspaceRepository } from "@/core/application/ports/IWorkspaceRepository";
import { INoteRepository } from "@/core/application/ports/INoteRepository";
import { assertPaidNoteAccess } from "@/core/domain/policies/note-access";

type SaveNoteDraftInput = {
  noteId: string;
  title: string;
  content: string;
  tags: string[];
};

export class SaveNoteDraftUseCase {
  constructor(
    private workspaceRepo: IWorkspaceRepository,
    private noteRepo: INoteRepository,
  ) {}

  async execute(userId: string, input: SaveNoteDraftInput) {
    const context = await this.workspaceRepo.getWorkspaceContext(userId);
    if (!context) {
      throw new Error("Workspace membership was not found");
    }

    assertPaidNoteAccess(context.workspace.planCode);

    return this.noteRepo.saveNoteDraft({
      workspaceId: context.workspace.id,
      userId,
      noteId: input.noteId,
      title: input.title,
      content: input.content,
      tags: input.tags,
    });
  }
}
