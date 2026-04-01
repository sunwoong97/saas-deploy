import { notFound, redirect } from "next/navigation";
import { NoteEditor } from "@/app/(protected)/notes/[noteId]/note-editor";
import { createUseCases } from "@/core/application/di-container";
import { createDevelopmentUser, getCurrentUser } from "@/lib/auth";

export default async function NotePage({
  params,
}: {
  params: Promise<{ noteId: string }>;
}) {
  const resolvedParams = await params;
  const user =
    (await getCurrentUser()) ??
    (process.env.NODE_ENV === "development" ? createDevelopmentUser() : null);

  if (!user) {
    redirect("/auth");
  }

  const [note, recentNotes] =
    user.id === "test-user-id"
      ? [
          {
            id: resolvedParams.noteId,
            workspaceId: "workspace-dev",
            title: "콘텐츠 전략 회의 메모",
            content:
              "다음 분기에는 서비스 소개 문구를 더 간결하게 정리하고, 결제 완료 후 사용자가 바로 첫 노트를 작성할 수 있도록 흐름을 개선한다.\n\n랜딩 페이지와 인증 페이지의 메시지는 같은 브랜드 톤을 유지해야 하며, 사용자가 어디에 있든 현재 상태를 쉽게 이해할 수 있어야 한다.",
            excerpt: "",
            updatedAt: new Date().toISOString(),
            isPinned: false,
            tags: ["전략", "브랜딩"],
          },
          [
            { id: resolvedParams.noteId, title: "콘텐츠 전략 회의 메모" },
            { id: "note-2", title: "온보딩 개선 아이디어" },
          ],
        ]
      : await Promise.all([
          createUseCases(user).getNoteDetailUseCase.execute(
            user.id,
            resolvedParams.noteId,
          ),
          createUseCases(user).getRecentNotesUseCase.execute(user.id),
        ]);

  if (!note) {
    notFound();
  }

  return <NoteEditor note={note} recentNotes={recentNotes} />;
}
