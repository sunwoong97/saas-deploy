import { UserAvatar } from "@/components/shared/UserAvatar";

type TestimonialCardProps = {
  quote: string;
  name: string;
  role: string;
  avatarUrl?: string;
};

export function TestimonialCard({
  quote,
  name,
  role,
  avatarUrl,
}: TestimonialCardProps) {
  return (
    <article className="min-w-[380px] rounded-[1.5rem] border border-black/5 bg-white p-8 shadow-sm">
      <p className="mb-6 text-lg italic text-[var(--color-on-surface)]">
        &quot;{quote}&quot;
      </p>
      <div className="flex items-center gap-4">
        <UserAvatar avatarUrl={avatarUrl} displayName={name} size="md" />
        <div>
          <p className="text-sm font-bold">{name}</p>
          <p className="text-xs text-[var(--color-outline)]">{role}</p>
        </div>
      </div>
    </article>
  );
}
