const PAID_PLAN_CODES = new Set(["pro", "enterprise"]);

type SubscriptionAccessInput = {
  cancelAtPeriodEnd?: boolean | null;
  currentPeriodEnd?: string | null;
};

export function hasPaidPlan(planCode: string) {
  return PAID_PLAN_CODES.has(planCode);
}

export function hasScheduledSubscriptionExpired(
  subscription: SubscriptionAccessInput | null | undefined,
  now: Date = new Date(),
) {
  if (!subscription?.cancelAtPeriodEnd || !subscription.currentPeriodEnd) {
    return false;
  }

  const currentPeriodEnd = new Date(subscription.currentPeriodEnd);

  if (Number.isNaN(currentPeriodEnd.getTime())) {
    return false;
  }

  return currentPeriodEnd.getTime() <= now.getTime();
}

export function resolveAccessiblePlanCode(
  workspacePlanCode: string,
  subscription: SubscriptionAccessInput | null | undefined,
  now: Date = new Date(),
) {
  if (!hasPaidPlan(workspacePlanCode)) {
    return workspacePlanCode;
  }

  if (hasScheduledSubscriptionExpired(subscription, now)) {
    return "free";
  }

  return workspacePlanCode;
}
