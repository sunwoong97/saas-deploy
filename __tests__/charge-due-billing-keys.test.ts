import { describe, expect, it, vi } from "vitest";
import { ChargeDueBillingKeysUseCase } from "@/core/application/use-cases/ChargeDueBillingKeys";

describe("ChargeDueBillingKeysUseCase", () => {
  const createTarget = (overrides: Record<string, unknown> = {}) => ({
    subscriptionId: "subscription-1",
    workspaceId: "workspace-1",
    planCode: "pro",
    billingProvider: "toss",
    billingKey: "billing-key-1",
    customerKey: "customer-key-1",
    amount: 2900,
    currency: "KRW",
    orderName: "Editorial Cloud Pro",
    currentPeriodStart: "2026-03-01T00:00:00.000Z",
    currentPeriodEnd: "2026-04-01T00:01:00+09:00",
    intervalMonths: 1,
    metadata: {},
    ...overrides,
  });

  it("charges every billing key due on the target local day regardless of time", async () => {
    const billingRepository = {
      listBillableSubscriptions: vi.fn().mockResolvedValue([
        createTarget({
          subscriptionId: "subscription-morning",
          billingKey: "billing-key-morning",
          customerKey: "customer-key-morning",
          currentPeriodEnd: "2026-04-01T00:01:00+09:00",
        }),
        createTarget({
          subscriptionId: "subscription-night",
          billingKey: "billing-key-night",
          customerKey: "customer-key-night",
          currentPeriodEnd: "2026-04-01T23:59:00+09:00",
        }),
        createTarget({
          subscriptionId: "subscription-tomorrow",
          billingKey: "billing-key-tomorrow",
          customerKey: "customer-key-tomorrow",
          currentPeriodEnd: "2026-04-02T00:01:00+09:00",
        }),
      ]),
      listPaidSubscriptionIdsForDate: vi.fn().mockResolvedValue([]),
      recordBillingSuccess: vi.fn().mockResolvedValue(undefined),
      recordBillingFailure: vi.fn().mockResolvedValue(undefined),
    };
    const billingGateway = {
      chargeBillingKey: vi.fn().mockImplementation(async ({ billingKey, orderId }) => ({
        paymentKey: `pay_${billingKey}`,
        orderId,
        totalAmount: 2900,
        approvedAt: "2026-04-01T03:00:00.000Z",
        receipt: {
          url: "https://example.com/receipt",
        },
      })),
    };

    const useCase = new ChargeDueBillingKeysUseCase(
      billingGateway,
      billingRepository,
    );

    const result = await useCase.execute({
      date: new Date("2026-04-01T12:00:00+09:00"),
      timeZone: "Asia/Seoul",
    });

    expect(result.totalDueCount).toBe(2);
    expect(result.chargedCount).toBe(2);
    expect(result.failedCount).toBe(0);
    expect(result.skippedCount).toBe(0);
    expect(billingGateway.chargeBillingKey).toHaveBeenCalledTimes(2);
    expect(billingGateway.chargeBillingKey).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        billingKey: "billing-key-morning",
        customerKey: "customer-key-morning",
        amount: 2900,
        orderId: expect.stringContaining("20260401"),
      }),
    );
    expect(billingGateway.chargeBillingKey).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        billingKey: "billing-key-night",
        customerKey: "customer-key-night",
        amount: 2900,
        orderId: expect.stringContaining("20260401"),
      }),
    );
    expect(billingRepository.recordBillingSuccess).toHaveBeenCalledTimes(2);
  });

  it("skips subscriptions that were already paid on the target day", async () => {
    const billingRepository = {
      listBillableSubscriptions: vi.fn().mockResolvedValue([
        createTarget({
          subscriptionId: "subscription-paid",
          currentPeriodEnd: "2026-04-01T10:00:00+09:00",
        }),
      ]),
      listPaidSubscriptionIdsForDate: vi
        .fn()
        .mockResolvedValue(["subscription-paid"]),
      recordBillingSuccess: vi.fn().mockResolvedValue(undefined),
      recordBillingFailure: vi.fn().mockResolvedValue(undefined),
    };
    const billingGateway = {
      chargeBillingKey: vi.fn(),
    };

    const useCase = new ChargeDueBillingKeysUseCase(
      billingGateway,
      billingRepository,
    );

    const result = await useCase.execute({
      date: new Date("2026-04-01T09:00:00+09:00"),
      timeZone: "Asia/Seoul",
    });

    expect(result.totalDueCount).toBe(1);
    expect(result.chargedCount).toBe(0);
    expect(result.failedCount).toBe(0);
    expect(result.skippedCount).toBe(1);
    expect(billingGateway.chargeBillingKey).not.toHaveBeenCalled();
    expect(billingRepository.recordBillingSuccess).not.toHaveBeenCalled();
    expect(billingRepository.recordBillingFailure).not.toHaveBeenCalled();
  });

  it("records failures and continues charging remaining billing keys", async () => {
    const billingRepository = {
      listBillableSubscriptions: vi.fn().mockResolvedValue([
        createTarget({
          subscriptionId: "subscription-missing-key",
          billingKey: null,
        }),
        createTarget({
          subscriptionId: "subscription-failed-charge",
          billingKey: "billing-key-failed",
        }),
        createTarget({
          subscriptionId: "subscription-success",
          billingKey: "billing-key-success",
        }),
      ]),
      listPaidSubscriptionIdsForDate: vi.fn().mockResolvedValue([]),
      recordBillingSuccess: vi.fn().mockResolvedValue(undefined),
      recordBillingFailure: vi.fn().mockResolvedValue(undefined),
    };
    const billingGateway = {
      chargeBillingKey: vi
        .fn()
        .mockRejectedValueOnce(new Error("card declined"))
        .mockImplementationOnce(async ({ orderId }) => ({
          paymentKey: "pay_success",
          orderId,
          totalAmount: 2900,
          approvedAt: "2026-04-01T03:00:00.000Z",
        })),
    };

    const useCase = new ChargeDueBillingKeysUseCase(
      billingGateway,
      billingRepository,
    );

    const result = await useCase.execute({
      date: new Date("2026-04-01T09:00:00+09:00"),
      timeZone: "Asia/Seoul",
    });

    expect(result.totalDueCount).toBe(3);
    expect(result.chargedCount).toBe(1);
    expect(result.failedCount).toBe(2);
    expect(result.skippedCount).toBe(0);
    expect(billingGateway.chargeBillingKey).toHaveBeenCalledTimes(2);
    expect(billingRepository.recordBillingFailure).toHaveBeenCalledTimes(2);
    expect(billingRepository.recordBillingSuccess).toHaveBeenCalledTimes(1);
  });
});
