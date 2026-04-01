import { IWorkspaceRepository } from "@/core/application/ports/IWorkspaceRepository";
import { INoteRepository } from "@/core/application/ports/INoteRepository";
import { assertPaidNoteAccess } from "@/core/domain/policies/note-access";

export class GetNoteDetailUseCase {
  constructor(
    private workspaceRepo: IWorkspaceRepository,
    private noteRepo: INoteRepository
  ) {}

  async execute(userId: string, noteId: string) {
    const context = await this.workspaceRepo.getWorkspaceContext(userId);
    if (!context) throw new Error("Workspace membership was not found");
    assertPaidNoteAccess(context.workspace.planCode);

    const count = await this.noteRepo.countNotesByWorkspace(context.workspace.id);
    if (count === 0) {
      await this.noteRepo.insertStarterContent(context.workspace.id, userId);
    }
    
    return await this.noteRepo.getNoteDetail(context.workspace.id, noteId);
  }
}
