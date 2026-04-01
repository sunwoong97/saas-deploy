import type { ReactNode } from "react";

type FeatureCheckItemProps = {
  children?: ReactNode;
  label?: string;
};

export function FeatureCheckItem({
  children,
  label,
}: FeatureCheckItemProps) {
  const content = children ?? label;

  return (
    <div className="flex items-start gap-3">
      <svg
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 text-[var(--color-primary)]"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          clipRule="evenodd"
          d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.25 7.313a1 1 0 0 1-1.418 0L3.29 9.266A1 1 0 1 1 4.704 7.85l4.047 4.046 6.54-6.6a1 1 0 0 1 1.414-.006Z"
          fillRule="evenodd"
        />
      </svg>
      <span>{content}</span>
    </div>
  );
}
