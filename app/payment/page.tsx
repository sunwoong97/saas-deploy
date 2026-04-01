import { redirect } from "next/navigation";
import { PaymentContent } from "@/app/payment/payment-content";
import { type UserProfile } from "@/core/domain/entities/User";
import { type WorkspaceSummary } from "@/core/domain/entities/Workspace";
import { canAccessPaidNotes } from "@/core/domain/policies/note-access";
import { getCurrentUser } from "@/lib/auth";

function getDevelopmentPaymentData(): {
  profile: UserProfile;
  workspace: WorkspaceSummary;
} {
  return {
    profile: {
      id: "dev-id",
      email: "test@editorial.cloud",
      display_name: "테스트 사용자",
      avatar_url: null,
    },
    workspace: {
      id: "ws-id",
      name: "테스트 워크스페이스",
      planCode: "free",
      role: "owner",
    },
  };
}

export default async function PaymentPage() {
  const user = await getCurrentUser();

  if (!user) {
    if (process.env.NODE_ENV === "development") {
      const developmentData = getDevelopmentPaymentData();
      return (
        <PaymentContent
          profile={developmentData.profile}
          workspace={developmentData.workspace}
        />
      );
    }

    redirect("/auth");
    return null;
  }

  if (user.id === "test-user-id") {
    const developmentData = getDevelopmentPaymentData();
    return (
      <PaymentContent
        profile={developmentData.profile}
        workspace={developmentData.workspace}
      />
    );
  }

  const { createUseCases } = await import("@/core/application/di-container");
  const { getWorkspaceContextUseCase } = createUseCases(user);
  const { profile, workspace } = await getWorkspaceContextUseCase.execute(user.id);

  if (canAccessPaidNotes(workspace.planCode)) {
    redirect("/dashboard");
  }

  return <PaymentContent profile={profile} workspace={workspace} />;
}
