type PlanBadgeProps = {
  planCode: string;
};

export function planLabel(planCode: string) {
  switch (planCode.toLowerCase()) {
    case "free":
    case "starter":
      return "\uC2A4\uD0C0\uD130 \uD50C\uB79C";
    case "pro":
    case "premium":
      return "\uD504\uB9AC\uBBF8\uC5C4 \uD50C\uB79C";
    case "enterprise":
      return "\uC5D4\uD130\uD504\uB77C\uC774\uC988 \uD50C\uB79C";
    default:
      return "\uC2A4\uD0C0\uD130 \uD50C\uB79C";
  }
}

export function PlanBadge({ planCode }: PlanBadgeProps) {
  return (
    <span className="text-xs font-medium text-slate-500">
      {planLabel(planCode)}
    </span>
  );
}
