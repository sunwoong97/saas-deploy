import Link from "next/link";
import { DashboardNote } from "@/core/domain/entities/Note";

type NoteCardProps = {
  featured: boolean;
  coverImageUrl: string | null;
  accentClassName?: string;
  timeAgo?: string;
  note: Pick<
    DashboardNote,
    "id" | "title" | "excerpt" | "attachmentCount" | "tagNames" | "isFavorite"
  >;
};

const titleMap = new Map<string, string>([
  ["Q4 2024 Knowledge Base Plan", "2024년 4분기 지식베이스 계획"],
  ["Visual System Guidelines", "비주얼 시스템 가이드라인"],
  ["Minimal Writing Notes", "미니멀 라이팅 노트"],
  ["Project To-Do List", "프로젝트 할 일 목록"],
  ["Untitled note", "제목 없는 노트"],
]);

const excerptMap = new Map<string, string>([
  [
    "Outline the operating model for an editorial workspace so documents stay searchable and structured.",
    "에디토리얼 워크스페이스 운영 방식을 정리해 문서가 더 잘 검색되고 구조적으로 관리되도록 설계합니다.",
  ],
  [
    "Reference notes for color, typography, and reusable visual rules across the product.",
    "서비스 전반에서 재사용할 색상, 타이포그래피, 비주얼 규칙을 정리한 기준 노트입니다.",
  ],
  [
    "A short memo on removing clutter and keeping writing direct.",
    "불필요한 요소를 줄이고 더 명확한 문장으로 정리하기 위한 짧은 메모입니다.",
  ],
  [
    "Environment setup, CI/CD hardening, and release readiness checklist.",
    "환경 설정, CI/CD 점검, 배포 준비 상태를 확인하기 위한 체크리스트입니다.",
  ],
]);

const tagMap = new Map<string, string>([
  ["Planning", "기획"],
  ["Archive", "아카이브"],
  ["Design", "디자인"],
  ["UIUX", "UI/UX"],
  ["IDEA", "아이디어"],
]);

function localizeTitle(value: string) {
  return titleMap.get(value) ?? value;
}

function localizeExcerpt(value: string) {
  return excerptMap.get(value) ?? value;
}

function localizeTag(value: string) {
  return tagMap.get(value) ?? value;
}

export function NoteCard({
  featured,
  coverImageUrl,
  accentClassName,
  timeAgo,
  note,
}: NoteCardProps) {
  const title = localizeTitle(note.title);
  const excerpt = localizeExcerpt(note.excerpt);
  const tagNames = note.tagNames.map(localizeTag);

  if (featured) {
    return (
      <Link
        className="group relative overflow-hidden rounded-[2rem] border border-[color:color-mix(in_srgb,var(--color-outline-variant)_10%,transparent)] bg-[var(--color-surface-container-lowest)] p-8 shadow-[0_20px_50px_rgba(0,67,200,0.04)] transition-all duration-300 hover:shadow-xl md:col-span-2 lg:col-span-2"
        href={`/notes/${note.id}`}
      >
        <div className="absolute right-0 top-0 p-6 opacity-10 transition-opacity group-hover:opacity-20">
          <div className="text-7xl font-black text-[var(--color-primary)]">EC</div>
        </div>
        <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[var(--color-primary)]">
          <span className="text-sm">★</span>
          중요 문서
        </div>
        <h3 className="mb-3 font-headline text-2xl font-bold leading-tight">
          {title}
        </h3>
        <p className="mb-6 max-w-2xl leading-relaxed text-[var(--color-on-surface-variant)]">
          {excerpt}
        </p>
        <div className="flex flex-wrap gap-2">
          {tagNames.map((tag) => (
            <span
              className="rounded-full bg-[var(--color-surface-container)] px-3 py-1 text-xs font-medium text-[var(--color-on-surface-variant)]"
              key={tag}
            >
              {tag}
            </span>
          ))}
        </div>
      </Link>
    );
  }

  if (coverImageUrl) {
    return (
      <Link
        className="group overflow-hidden rounded-[2rem] border border-[color:color-mix(in_srgb,var(--color-outline-variant)_10%,transparent)] bg-[var(--color-surface-container-lowest)] shadow-sm transition-all hover:shadow-md"
        href={`/notes/${note.id}`}
      >
        <div className="relative h-32 bg-slate-200">
          <img
            alt={title}
            className="h-full w-full object-cover grayscale transition-all duration-500 group-hover:grayscale-0"
            src={coverImageUrl}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>
        <div className="p-5">
          <h3 className="mb-2 font-headline text-lg font-bold">{title}</h3>
          <p className="mb-2 text-sm text-[var(--color-on-surface-variant)]">
            {excerpt}
          </p>
          <div className="text-xs text-[var(--color-outline)]">
            첨부 파일 {Math.max(note.attachmentCount, 2)}개
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      className="rounded-[2rem] border border-[color:color-mix(in_srgb,var(--color-outline-variant)_10%,transparent)] bg-[var(--color-surface-container-lowest)] p-6 shadow-sm transition-all hover:shadow-md"
      href={`/notes/${note.id}`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className={`rounded-lg p-2 ${accentClassName ?? ""}`}>
          <span className="text-sm font-black">EC</span>
        </div>
        <span className="text-[10px] text-[color:color-mix(in_srgb,var(--color-outline)_70%,transparent)]">
          {timeAgo}
        </span>
      </div>
      <h3 className="mb-2 font-headline text-lg font-bold">{title}</h3>
      <p className="mb-4 text-sm text-[var(--color-on-surface-variant)]">
        {excerpt}
      </p>
      <div className="flex flex-wrap gap-2">
        {tagNames.length > 0 ? (
          tagNames.map((tag) => (
            <span
              className="text-xs font-semibold text-[var(--color-primary)]"
              key={tag}
            >
              #{tag}
            </span>
          ))
        ) : (
          <span className="text-xs font-semibold text-[var(--color-primary)]">
            #{note.isFavorite ? "중요" : "초안"}
          </span>
        )}
      </div>
    </Link>
  );
}
