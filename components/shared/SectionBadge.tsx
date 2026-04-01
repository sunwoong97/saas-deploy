import type { ReactNode } from "react";

type SectionBadgeProps = {
  children: ReactNode;
  variant?: "primary" | "default";
};

const variantClassNames = {
  default:
    "border border-white/70 bg-white/75 text-[var(--color-primary)] shadow-sm backdrop-blur",
  primary:
    "bg-[var(--color-primary-fixed)] text-[var(--color-on-primary-fixed)]",
} as const;

export function SectionBadge({
  children,
  variant = "default",
}: SectionBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.2em] ${variantClassNames[variant]}`}
    >
      {children}
    </span>
  );
}
