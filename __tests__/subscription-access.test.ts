import { describe, expect, it } from "vitest";
import {
  hasScheduledSubscriptionExpired,
  resolveAccessiblePlanCode,
} from "@/core/domain/policies/subscription-access";

describe("subscription access policy", () => {
  it("keeps paid access until the scheduled cancellation period ends", () => {
    const now = new Date("2026-04-01T00:00:00.000Z");

    expect(
      resolveAccessiblePlanCode(
        "pro",
        {
          cancelAtPeriodEnd: true,
          currentPeriodEnd: "2026-04-15T00:00:00.000Z",
        },
        now,
      ),
    ).toBe("pro");
  });

  it("downgrades access after the scheduled cancellation period ends", () => {
    const now = new Date("2026-04-16T00:00:00.000Z");

    expect(
      resolveAccessiblePlanCode(
        "pro",
        {
          cancelAtPeriodEnd: true,
          currentPeriodEnd: "2026-04-15T00:00:00.000Z",
        },
        now,
      ),
    ).toBe("free");
    expect(
      hasScheduledSubscriptionExpired(
        {
          cancelAtPeriodEnd: true,
          currentPeriodEnd: "2026-04-15T00:00:00.000Z",
        },
        now,
      ),
    ).toBe(true);
  });

  it("does not downgrade access for uncancelled subscriptions", () => {
    const now = new Date("2026-04-16T00:00:00.000Z");

    expect(
      resolveAccessiblePlanCode(
        "enterprise",
        {
          cancelAtPeriodEnd: false,
          currentPeriodEnd: "2026-04-15T00:00:00.000Z",
        },
        now,
      ),
    ).toBe("enterprise");
  });
});
