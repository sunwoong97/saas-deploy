import type { ReactNode } from "react";
import Link from "next/link";
import { signOutAction } from "@/app/actions";
import { PlanBadge } from "@/components/shared/PlanBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";

type AppSidebarProps = {
  workspaceName: string;
  planCode: string;
  avatarUrl?: string;
  currentNoteId?: string;
  recentNotes?: Array<{ id: string; title: string }>;
  children?: ReactNode;
};

export function AppSidebar({
  workspaceName,
  planCode,
  avatarUrl,
  currentNoteId,
  recentNotes,
  children,
}: AppSidebarProps) {
  return (
    <aside className="hidden h-screen w-64 shrink-0 flex-col gap-2 border-r border-slate-200 bg-slate-50 p-4 text-sm antialiased md:flex">
      <div className="mb-6 px-2">
        <h1 className="font-headline text-lg font-bold tracking-tighter text-slate-900">
          Editorial Cloud
        </h1>
        <div className="mt-4 flex items-center gap-3">
          <UserAvatar
            avatarUrl={avatarUrl}
            displayName={workspaceName}
            size="md"
          />
          <div>
            <p className="font-semibold leading-tight text-slate-900">
              {workspaceName}
            </p>
            <PlanBadge planCode={planCode} />
          </div>
        </div>
      </div>

      {children ? <div className="mb-6">{children}</div> : null}

      <nav className="flex-1 space-y-1">
        <Link
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-slate-500 hover:bg-white"
          href="/dashboard"
        >
          모든 문서
        </Link>
        <Link
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-slate-500 hover:bg-white"
          href="/notes"
        >
          노트 관리
        </Link>
        <div className="rounded-lg px-3 py-2.5 text-slate-500">보관함</div>
        <div className="rounded-lg px-3 py-2.5 text-slate-500">태그</div>
        <div className="rounded-lg px-3 py-2.5 text-slate-500">검색</div>
      </nav>

      {recentNotes?.length ? (
        <div className="border-t border-slate-200 pt-4">
          <p className="mb-3 px-2 text-[11px] font-semibold tracking-[0.16em] text-slate-400">
            최근 문서
          </p>
          <div className="space-y-1">
            {recentNotes.map((recent) => (
              <Link
                className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                  recent.id === currentNoteId
                    ? "bg-slate-900 text-white"
                    : "text-slate-500 hover:bg-slate-200/70"
                }`}
                href={`/notes/${recent.id}`}
                key={recent.id}
              >
                {recent.title || "제목 없는 문서"}
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-auto space-y-2 border-t border-slate-200/60 pt-4">
        <div className="rounded-lg px-3 py-2 text-slate-500">설정</div>
        <div className="rounded-lg px-3 py-2 text-slate-500">지원 문의</div>
        <form action={signOutAction}>
          <button
            className="w-full rounded-lg px-3 py-2 text-left font-semibold text-slate-600 transition-colors hover:bg-white hover:text-[var(--color-primary)]"
            type="submit"
          >
            로그아웃
          </button>
        </form>
      </div>
    </aside>
  );
}
