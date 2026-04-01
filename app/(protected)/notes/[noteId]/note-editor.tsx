"use client";

import Link from "next/link";
import {
  startTransition,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
  useTransition,
} from "react";
import {
  deleteNoteAction,
  saveNoteDraft,
  togglePinnedNoteAction,
} from "@/app/(protected)/notes/actions";

type NoteEditorProps = {
  note: {
    id: string;
    title: string;
    content: string;
    tags: string[];
    updatedAt: string;
    isPinned: boolean;
  };
  recentNotes: Array<{ id: string; title: string }>;
};

function formatSavedLabel(updatedAt: string) {
  const date = new Date(updatedAt);
  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function NoteEditor({ note }: NoteEditorProps) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [tags, setTags] = useState(note.tags);
  const [tagInput, setTagInput] = useState("");
  const [lastSavedAt, setLastSavedAt] = useState(note.updatedAt);
  const [isPinned, setIsPinned] = useState(note.isPinned);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, startSavingTransition] = useTransition();

  const deferredTitle = useDeferredValue(title);
  const deferredContent = useDeferredValue(content);
  const deferredTags = useDeferredValue(tags);
  const snapshot = useMemo(
    () =>
      JSON.stringify({
        title: deferredTitle,
        content: deferredContent,
        tags: deferredTags,
      }),
    [deferredContent, deferredTags, deferredTitle],
  );
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState(snapshot);

  const persistDraft = useEffectEvent(async () => {
    const result = await saveNoteDraft({
      noteId: note.id,
      title: deferredTitle,
      content: deferredContent,
      tags: deferredTags,
    });

    setLastSavedAt(result.updatedAt);
    setLastSavedSnapshot(
      JSON.stringify({
        title: deferredTitle,
        content: deferredContent,
        tags: deferredTags,
      }),
    );
    setSaveError(null);
  });

  useEffect(() => {
    if (snapshot === lastSavedSnapshot) {
      return;
    }

    const timeout = window.setTimeout(() => {
      startSavingTransition(async () => {
        try {
          await persistDraft();
        } catch {
          setSaveError("저장에 실패했습니다.");
        }
      });
    }, 900);

    return () => window.clearTimeout(timeout);
  }, [lastSavedSnapshot, persistDraft, snapshot, startSavingTransition]);

  const saveLabel = saveError
    ? saveError
    : isSaving || snapshot !== lastSavedSnapshot
      ? "변경사항을 저장하는 중입니다..."
      : `모든 변경사항이 저장됨 · ${formatSavedLabel(lastSavedAt)}`;

  return (
    <main className="relative flex min-h-[calc(100vh-72px)] flex-1 flex-col bg-[var(--color-surface-container-lowest)] text-[var(--color-on-surface)]">
      <header className="flex h-16 items-center justify-between bg-white/80 px-6 backdrop-blur-md md:px-8">
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-600">
            동기화
          </span>
          <span className="font-medium">{saveLabel}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              isPinned
                ? "bg-[var(--color-primary-fixed)] text-[var(--color-primary)]"
                : "bg-[var(--color-surface-container-high)] text-[var(--color-on-surface-variant)]"
            }`}
            onClick={() => {
              const nextPinned = !isPinned;
              setIsPinned(nextPinned);
              startTransition(async () => {
                try {
                  await togglePinnedNoteAction(note.id, nextPinned);
                } catch {
                  setIsPinned(!nextPinned);
                }
              });
            }}
            type="button"
          >
            {isPinned ? "고정된 문서" : "즐겨찾기"}
          </button>
          <Link
            className="rounded-lg bg-[var(--color-surface-container-high)] px-4 py-2 text-sm font-semibold text-[var(--color-on-surface)]"
            href="/dashboard"
          >
            대시보드
          </Link>
          <button
            className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100"
            onClick={() => {
              if (!window.confirm("이 노트를 삭제할까요?")) {
                return;
              }

              startTransition(async () => {
                await deleteNoteAction(note.id);
              });
            }}
            type="button"
          >
            삭제
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-8 md:px-8 md:py-12">
        <div className="mx-auto flex w-full max-w-3xl flex-col">
          <div className="sticky top-0 z-10 mb-8 flex w-fit items-center gap-1 rounded-xl bg-[var(--color-surface-container-low)] p-1.5 shadow-sm">
            {["B", "I", "•", '"', "링크", "이미지"].map((tool) => (
              <button
                key={tool}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--color-on-surface-variant)] transition-colors hover:bg-white hover:text-[var(--color-primary)]"
                type="button"
              >
                {tool}
              </button>
            ))}
          </div>

          <div className="space-y-6">
            <input
              className="w-full border-none bg-transparent p-0 font-headline text-4xl font-extrabold tracking-tight text-[var(--color-on-surface)] outline-none placeholder:text-[var(--color-surface-variant)]"
              onChange={(event) => setTitle(event.target.value)}
              onInput={() => setSaveError(null)}
              placeholder="노트 제목을 입력하세요..."
              value={title}
            />

            <div className="flex flex-wrap items-center gap-2">
              {tags.map((tag) => (
                <button
                  key={tag}
                  className="rounded-full bg-[var(--color-surface-container)] px-3 py-1 text-xs font-semibold text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-primary-fixed)] hover:text-[var(--color-primary)]"
                  onClick={() =>
                    setTags((current) => current.filter((value) => value !== tag))
                  }
                  type="button"
                >
                  #{tag}
                </button>
              ))}
              <input
                className="min-w-36 rounded-full border-none bg-[var(--color-surface-container-low)] px-3 py-2 text-xs font-medium text-[var(--color-on-surface)] outline-none placeholder:text-[var(--color-outline)]"
                onChange={(event) => setTagInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || !tagInput.trim()) {
                    return;
                  }

                  event.preventDefault();
                  const nextTag = tagInput.trim();
                  setSaveError(null);
                  setTags((current) =>
                    current.includes(nextTag) ? current : [...current, nextTag],
                  );
                  setTagInput("");
                }}
                placeholder="태그 추가 후 Enter"
                value={tagInput}
              />
            </div>

            <textarea
              className="min-h-[560px] w-full resize-none border-none bg-transparent p-0 text-lg leading-9 text-[var(--color-on-surface)] outline-none placeholder:text-[var(--color-surface-variant)]"
              onChange={(event) => setContent(event.target.value)}
              onInput={() => setSaveError(null)}
              placeholder="생각을 자유롭게 기록해 보세요..."
              value={content}
            />
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 right-8 hidden md:block">
        <button
          className="flex size-14 items-center justify-center rounded-full bg-[var(--color-primary)] text-lg font-bold text-white shadow-xl"
          type="button"
        >
          AI
        </button>
      </div>
    </main>
  );
}
