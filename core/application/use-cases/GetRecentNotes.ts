import { IWorkspaceRepository } from "@/core/application/ports/IWorkspaceRepository";
import { INoteRepository } from "@/core/application/ports/INoteRepository";
import { assertPaidNoteAccess } from "@/core/domain/policies/note-access";

export class GetRecentNotesUseCase {
  constructor(
    private workspaceRepo: IWorkspaceRepository,
    private noteRepo: INoteRepository
  ) {}

  async execute(userId: string, limit = 6) {
    const context = await this.workspaceRepo.getWorkspaceContext(userId);
    if (!context) throw new Error("Workspace membership was not found");
    assertPaidNoteAccess(context.workspace.planCode);
    
    return await this.noteRepo.getRecentNotes(context.workspace.id, limit);
  }
}
