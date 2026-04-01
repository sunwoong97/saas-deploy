import { redirect } from "next/navigation";
import { SubscriptionManagementCard } from "@/app/(protected)/dashboard/subscription-management-card";
import { NoteCard } from "@/components/shared/NoteCard";
import { createUseCases } from "@/core/application/di-container";
import { type DashboardNote } from "@/core/domain/entities/Note";
import { type WorkspaceSummary } from "@/core/domain/entities/Workspace";
import { createDevelopmentUser, getCurrentUser } from "@/lib/auth";

type DashboardViewModel = {
  workspace: WorkspaceSummary;
  notes: DashboardNote[];
};

function timeAgo(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const hour = 3_600_000;
  const day = 86_400_000;

  if (diff < hour) {
    return `${Math.max(1, Math.round(diff / 60_000))}분 전`;
  }

  if (diff < day) {
    return `${Math.round(diff / hour)}시간 전`;
  }

  return `${Math.round(diff / day)}일 전`;
}

function getDevelopmentDashboardData(): DashboardViewModel {
  return {
    workspace: {
      id: "workspace-dev",
      name: "Editorial Cloud",
      planCode: "pro",
      role: "owner",
      currentPeriodEnd: new Date(Date.now() + 14 * 86_400_000).toISOString(),
      cancelAtPeriodEnd: false,
    },
    notes: [
      {
        id: "note-1",
        title: "브랜드 톤 앤 매너 정리",
        excerpt:
          "에디토리얼 클라우드의 문장 톤, 버튼 카피, 사용자 안내 문구를 통일하기 위한 초안입니다.",
        content: "",
        coverImageUrl: null,
        isPinned: true,
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        attachmentCount: 0,
        tagNames: ["브랜딩", "카피"],
        isFavorite: true,
      },
      {
        id: "note-2",
        title: "온보딩 화면 개선 메모",
        excerpt:
          "첫 진입 사용자가 서비스 흐름을 빠르게 이해할 수 있도록 온보딩 단계를 더 간결하게 정리합니다.",
        content: "",
        coverImageUrl: null,
        isPinned: false,
        updatedAt: new Date(Date.now() - 2 * 3_600_000).toISOString(),
        createdAt: new Date().toISOString(),
        attachmentCount: 0,
        tagNames: ["온보딩"],
        isFavorite: false,
      },
      {
        id: "note-3",
        title: "결제 전환율 점검 체크리스트",
        excerpt:
          "결제 페이지 문구, 플랜 비교, 완료 후 이동 경로를 기준으로 전환 흐름을 점검하기 위한 체크리스트입니다.",
        content: "",
        coverImageUrl: null,
        isPinned: false,
        updatedAt: new Date(Date.now() - 86_400_000).toISOString(),
        createdAt: new Date().toISOString(),
        attachmentCount: 1,
        tagNames: ["결제", "QA"],
        isFavorite: false,
      },
    ],
  };
}

export default async function DashboardPage() {
  const user =
    (await getCurrentUser()) ??
    (process.env.NODE_ENV === "development" ? createDevelopmentUser() : null);

  if (!user) {
    redirect("/auth");
  }

  const dashboardData =
    user.id === "test-user-id"
      ? getDevelopmentDashboardData()
      : await createUseCases(user).getDashboardDataUseCase.execute(user.id);

  const [featuredNote, ...otherNotes] = dashboardData.notes;

  return (
    <div className="h-full bg-[var(--color-surface)] p-8 lg:p-12">
      <header className="mx-auto mb-12 flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-center">
        <div>
          <h2 className="mb-1 font-headline text-3xl font-extrabold tracking-tight text-[var(--color-on-surface)]">
            최근 문서
          </h2>
          <p className="text-sm text-[var(--color-on-surface-variant)]">
            최근 작업한 문서를 빠르게 다시 열고 중요한 초안을 이어서 정리해 보세요.
          </p>
        </div>

        <div className="group relative w-full md:w-96">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-outline)] transition-colors group-focus-within:text-[var(--color-primary)]">
            <svg
              aria-hidden="true"
              className="size-4"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                cx="11"
                cy="11"
                r="6"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="m20 20-4.2-4.2"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.8"
              />
            </svg>
          </div>
          <input
            className="w-full rounded-xl border-none bg-[var(--color-surface-container-low)] py-3.5 pl-12 pr-4 text-[var(--color-on-surface)] outline-none ring-0 placeholder:text-[color:color-mix(in_srgb,var(--color-outline)_60%,transparent)]"
            placeholder="제목, 키워드, 날짜로 검색"
            readOnly
            type="text"
          />
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {featuredNote ? (
          <NoteCard
            coverImageUrl={featuredNote.coverImageUrl}
            featured
            note={featuredNote}
          />
        ) : null}

        {otherNotes.map((note, index) => {
          const accentClassName =
            index % 3 === 0
              ? "bg-[color:color-mix(in_srgb,var(--color-secondary)_16%,white)] text-[var(--color-secondary)]"
              : index % 3 === 1
                ? "bg-[var(--color-primary-fixed)] text-[var(--color-primary)]"
                : "bg-[color:color-mix(in_srgb,var(--color-tertiary,#c13600)_14%,white)] text-[var(--color-tertiary,#c13600)]";

          return (
            <NoteCard
              accentClassName={accentClassName}
              coverImageUrl={note.coverImageUrl}
              featured={false}
              key={note.id}
              note={note}
              timeAgo={timeAgo(note.updatedAt)}
            />
          );
        })}
      </div>

      <section className="mx-auto mt-12 flex max-w-6xl flex-col items-center justify-center rounded-[2rem] border border-white/40 bg-white/70 p-10 text-center shadow-[0_18px_44px_rgba(15,23,42,0.06)] backdrop-blur-md">
        <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-white shadow-sm">
          <span className="text-3xl text-[var(--color-primary)]">⌘</span>
        </div>
        <h4 className="mb-2 font-headline text-xl font-bold">
          어디서든 같은 흐름으로 이어서 작업하세요
        </h4>
        <p className="mb-8 max-w-md text-[var(--color-on-surface-variant)]">
          Editorial Cloud는 초안을 거의 실시간으로 동기화해 기기를 바꿔도 작업 흐름이 끊기지 않습니다.
        </p>
      </section>

      <SubscriptionManagementCard
        cancelAtPeriodEnd={dashboardData.workspace.cancelAtPeriodEnd}
        currentPeriodEnd={dashboardData.workspace.currentPeriodEnd}
        planCode={dashboardData.workspace.planCode}
        role={dashboardData.workspace.role}
      />
    </div>
  );
}
