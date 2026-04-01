import { describe, expect, it, vi } from "vitest";
import { CancelSubscriptionAtPeriodEndUseCase } from "@/core/application/use-cases/CancelSubscriptionAtPeriodEnd";

describe("CancelSubscriptionAtPeriodEndUseCase", () => {
  it("deletes the billing key and schedules cancellation while keeping access until period end", async () => {
    const workspaceRepo = {
      getWorkspaceContext: vi.fn().mockResolvedValue({
        profile: {
          id: "user-1",
          display_name: "Editor",
          email: "editor@example.com",
          avatar_url: null,
        },
        workspace: {
          id: "workspace-1",
          name: "Editorial Cloud",
          planCode: "pro",
          role: "owner",
        },
      }),
    };
    const subscriptionRepository = {
      getLatestSubscription: vi.fn().mockResolvedValue({
        id: "subscription-1",
        workspaceId: "workspace-1",
        planCode: "pro",
        status: "active",
        cancelAtPeriodEnd: false,
        currentPeriodStart: "2026-04-01T00:00:00.000Z",
        currentPeriodEnd: "2026-05-01T00:00:00.000Z",
        billingKey: "billing-key-1",
        customerKey: "customer-1",
        metadata: {
          billingKey: "billing-key-1",
          customerKey: "customer-1",
          orderName: "Editorial Cloud Pro",
          amount: 2900,
        },
      }),
      cancelSubscriptionAtPeriodEnd: vi.fn().mockResolvedValue(undefined),
    };
    const billingKeyManagementGateway = {
      deleteBillingKey: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new CancelSubscriptionAtPeriodEndUseCase(
      workspaceRepo,
      subscriptionRepository,
      billingKeyManagementGateway,
    );

    const result = await useCase.execute("user-1");

    expect(billingKeyManagementGateway.deleteBillingKey).toHaveBeenCalledWith(
      "billing-key-1",
    );
    expect(
      subscriptionRepository.cancelSubscriptionAtPeriodEnd,
    ).toHaveBeenCalledWith({
      subscriptionId: "subscription-1",
      metadata: expect.objectContaining({
        billingKey: null,
        cancelRequestedAt: expect.any(String),
      }),
    });
    expect(result).toEqual({
      status: "scheduled",
      accessEndsAt: "2026-05-01T00:00:00.000Z",
    });
  });

  it("does not call Toss again when cancellation is already scheduled", async () => {
    const workspaceRepo = {
      getWorkspaceContext: vi.fn().mockResolvedValue({
        profile: {
          id: "user-1",
          display_name: "Editor",
          email: "editor@example.com",
          avatar_url: null,
        },
        workspace: {
          id: "workspace-1",
          name: "Editorial Cloud",
          planCode: "pro",
          role: "owner",
        },
      }),
    };
    const subscriptionRepository = {
      getLatestSubscription: vi.fn().mockResolvedValue({
        id: "subscription-1",
        workspaceId: "workspace-1",
        planCode: "pro",
        status: "active",
        cancelAtPeriodEnd: true,
        currentPeriodStart: "2026-04-01T00:00:00.000Z",
        currentPeriodEnd: "2026-05-01T00:00:00.000Z",
        billingKey: null,
        customerKey: "customer-1",
        metadata: {},
      }),
      cancelSubscriptionAtPeriodEnd: vi.fn(),
    };
    const billingKeyManagementGateway = {
      deleteBillingKey: vi.fn(),
    };

    const useCase = new CancelSubscriptionAtPeriodEndUseCase(
      workspaceRepo,
      subscriptionRepository,
      billingKeyManagementGateway,
    );

    await expect(useCase.execute("user-1")).resolves.toEqual({
      status: "already_scheduled",
      accessEndsAt: "2026-05-01T00:00:00.000Z",
    });
    expect(billingKeyManagementGateway.deleteBillingKey).not.toHaveBeenCalled();
    expect(
      subscriptionRepository.cancelSubscriptionAtPeriodEnd,
    ).not.toHaveBeenCalled();
  });
});
