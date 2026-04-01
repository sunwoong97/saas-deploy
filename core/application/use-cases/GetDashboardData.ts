import { IWorkspaceRepository } from "@/core/application/ports/IWorkspaceRepository";
import { INoteRepository } from "@/core/application/ports/INoteRepository";
import { assertPaidNoteAccess } from "@/core/domain/policies/note-access";

export class GetDashboardDataUseCase {
  constructor(
    private workspaceRepo: IWorkspaceRepository,
    private noteRepo: INoteRepository
  ) {}

  async execute(userId: string) {
    const context = await this.workspaceRepo.getWorkspaceContext(userId);
    if (!context) throw new Error("Workspace membership was not found");
    assertPaidNoteAccess(context.workspace.planCode);
    
    const count = await this.noteRepo.countNotesByWorkspace(context.workspace.id);
    if (count === 0) {
      await this.noteRepo.insertStarterContent(context.workspace.id, userId);
    }
    
    const notes = await this.noteRepo.getDashboardNotes(context.workspace.id, userId);
    return { authUser: { id: userId }, profile: context.profile, workspace: context.workspace, notes };
  }
}
