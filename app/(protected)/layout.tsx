import { redirect } from "next/navigation";
import { createNoteAction } from "@/app/(protected)/dashboard/actions";
import { AppSidebar } from "@/components/shared/AppSidebar";
import { createUseCases } from "@/core/application/di-container";
import { canAccessPaidNotes } from "@/core/domain/policies/note-access";
import { createDevelopmentUser, getCurrentUser } from "@/lib/auth";

const profileImage =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDxX_gNIObmM7qni7UfDqWoGIxvDi0FLaQKJlGT6dzMrEVtYpLE6LI5FRbSEy7kWoC-DBdiirF2gzyPIGWAdRSrJtF70e85eB3fmN5NX99oeokqlDMkpG92lb0jtdG1Z4sp72Og2lKlQLX0nrm8Ct-eB0SGZt8zUFxLD2aCDi7TQTJNUHewkwA1cQEAOgWZL_P3R3nEitRf0WXr_I1SntJS4XgY69zyLz6_lOAFVX8nTkHs4NfS7UBKi9V80MHCSkwdnWTYxYicEIM";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user =
    (await getCurrentUser()) ??
    (process.env.NODE_ENV === "development" ? createDevelopmentUser() : null);

  if (!user) {
    redirect("/auth");
  }

  const resolvedLayoutData =
    user.id === "test-user-id"
      ? {
          profile: {
            display_name: "테스트 사용자",
            avatar_url: null,
          },
          workspace: {
            id: "workspace-dev",
            name: "테스트 워크스페이스",
            planCode: "pro",
          },
          notes: [],
        }
      : await (async () => {
          const useCases = createUseCases(user);
          const context = await useCases.getWorkspaceContextUseCase.execute(user.id);

          if (!canAccessPaidNotes(context.workspace.planCode)) {
            redirect("/payment?required=notes");
          }

          return {
            ...context,
            notes: await useCases.getRecentNotesUseCase.execute(user.id, 5),
          };
        })();

  const { profile, workspace, notes } = resolvedLayoutData;

  if (!canAccessPaidNotes(workspace.planCode)) {
    redirect("/payment?required=notes");
  }

  return (
    <div className="flex h-full min-h-[calc(100vh-72px)] bg-[var(--color-surface)] text-[var(--color-on-surface)]">
      <div className="fixed left-0 top-0 z-20 h-screen md:top-[72px]">
        <AppSidebar
          avatarUrl={profile.avatar_url ?? profileImage}
          planCode={workspace.planCode}
          recentNotes={notes.slice(0, 5)}
          workspaceName={workspace.name}
        >
          <form action={createNoteAction}>
            <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-container)] py-3 font-semibold text-white shadow-lg shadow-blue-700/20 transition-all active:scale-95">
              <span className="rounded-full bg-white/15 px-2 py-1 text-xs">+</span>
              새 노트 만들기
            </button>
          </form>
        </AppSidebar>
      </div>

      <main className="w-full md:ml-64">{children}</main>
    </div>
  );
}
