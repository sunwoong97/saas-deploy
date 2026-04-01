import { resolvePlanDefinition } from "@/core/domain/plans";

type PlanBadgeProps = {
  planCode: string;
};

export function planLabel(planCode: string) {
  return resolvePlanDefinition(planCode).badgeLabel;
}

export function PlanBadge({ planCode }: PlanBadgeProps) {
  return (
    <span className="text-xs font-medium text-slate-500">
      {planLabel(planCode)}
    </span>
  );
}
