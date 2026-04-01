import { IWorkspaceRepository } from "@/core/application/ports/IWorkspaceRepository";

export class GetWorkspaceContextUseCase {
  constructor(private workspaceRepo: IWorkspaceRepository) {}

  async execute(userId: string) {
    const context = await this.workspaceRepo.getWorkspaceContext(userId);
    if (!context) throw new Error("Workspace membership was not found");
    return context;
  }
}
