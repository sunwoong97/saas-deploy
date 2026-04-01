import { WorkspaceSummary } from "@/core/domain/entities/Workspace";
import { UserProfile } from "@/core/domain/entities/User";

export interface IWorkspaceRepository {
  getWorkspaceContext(userId: string): Promise<{ profile: UserProfile; workspace: WorkspaceSummary } | null>;
}
