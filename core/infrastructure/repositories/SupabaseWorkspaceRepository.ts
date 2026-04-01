import { IWorkspaceRepository } from "@/core/application/ports/IWorkspaceRepository";
import { UserProfile } from "@/core/domain/entities/User";
import { WorkspaceSummary } from "@/core/domain/entities/Workspace";
import { resolveAccessiblePlanCode } from "@/core/domain/policies/subscription-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type AuthUserLike = {
  id: string;
  email?: string | null;
  user_metadata?: {
    display_name?: string | null;
    avatar_url?: string | null;
  };
};

export class SupabaseWorkspaceRepository implements IWorkspaceRepository {
  constructor(private authUser?: AuthUserLike) {}

  async getWorkspaceContext(
    userId: string,
  ): Promise<{ profile: UserProfile; workspace: WorkspaceSummary } | null> {
    const supabase = await createServerSupabaseClient();
    const { data: memberships, error: membershipError } = await supabase
      .from("workspace_members")
      .select("workspace_id, role")
      .eq("user_id", userId)
      .order("created_at", { ascending: true })
      .limit(1);

    if (membershipError) {
      throw membershipError;
    }

    const membership = memberships?.[0];

    if (!membership) {
      return null;
    }

    const { data: workspace, error: workspaceError } = await supabase
      .from("workspaces")
      .select("id, name, plan_code")
      .eq("id", membership.workspace_id)
      .single();

    if (workspaceError || !workspace) {
      throw workspaceError ?? new Error("Workspace not found");
    }

    const { data: subscription, error: subscriptionError } = await supabase
      .from("subscriptions")
      .select("status, current_period_end, cancel_at_period_end")
      .eq("workspace_id", workspace.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (subscriptionError) {
      throw subscriptionError;
    }

    const currentPeriodEnd =
      typeof subscription?.current_period_end === "string"
        ? subscription.current_period_end
        : null;
    const cancelAtPeriodEnd = subscription?.cancel_at_period_end === true;
    const resolvedPlanCode = resolveAccessiblePlanCode(
      workspace.plan_code as string,
      {
        cancelAtPeriodEnd,
        currentPeriodEnd,
      },
    );

    const { data: profile } = await supabase
      .from("user")
      .select("id, display_name, email, avatar_url")
      .eq("id", userId)
      .maybeSingle();

    return {
      profile:
        profile ??
        ({
          id: userId,
          display_name:
            this.authUser?.user_metadata?.display_name ??
            this.authUser?.email?.split("@")[0] ??
            "Editorial User",
          email: this.authUser?.email ?? null,
          avatar_url: this.authUser?.user_metadata?.avatar_url ?? null,
        } satisfies UserProfile),
      workspace: {
        id: workspace.id as string,
        name: workspace.name as string,
        planCode: resolvedPlanCode,
        role: membership.role as string,
        subscriptionStatus:
          typeof subscription?.status === "string" ? subscription.status : null,
        currentPeriodEnd,
        cancelAtPeriodEnd,
      },
    };
  }
}
