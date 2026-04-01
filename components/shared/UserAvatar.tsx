type UserAvatarProps = {
  displayName: string;
  avatarUrl?: string;
  size?: "sm" | "md" | "lg";
};

const sizeClassNames = {
  sm: "size-8 text-xs rounded-xl",
  md: "size-10 text-sm rounded-full",
  lg: "size-14 text-lg rounded-2xl",
} as const;

export function UserAvatar({
  displayName,
  avatarUrl,
  size = "md",
}: UserAvatarProps) {
  const initial = displayName.slice(0, 1).toUpperCase() || "?";
  const sizeClassName = sizeClassNames[size];

  if (avatarUrl) {
    return (
      <div
        className={`flex items-center justify-center overflow-hidden bg-[var(--color-surface-container-highest)] ${sizeClassName}`}
      >
        <img
          alt={displayName}
          className="h-full w-full object-cover"
          src={avatarUrl}
        />
      </div>
    );
  }

  return (
    <div
      aria-label={displayName}
      className={`flex items-center justify-center bg-[var(--color-primary)] text-center font-bold text-white shadow-lg shadow-blue-700/15 ${sizeClassName}`}
    >
      {initial}
    </div>
  );
}
