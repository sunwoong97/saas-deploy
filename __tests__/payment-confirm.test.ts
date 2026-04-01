import { describe, expect, it, vi } from "vitest";
import { ConfirmPaymentUseCase } from "@/core/application/use-cases/ConfirmPayment";

describe("ConfirmPaymentUseCase", () => {
  it("returns a success result when payment confirmation succeeds", async () => {
    const paymentGateway = {
      confirmPayment: vi.fn().mockResolvedValue({
        success: true,
      }),
    };

    const useCase = new ConfirmPaymentUseCase(paymentGateway);

    await expect(
      useCase.execute({
        paymentKey: "pay_test_key",
        orderId: "order_123",
        amount: 4900,
      }),
    ).resolves.toEqual({
      success: true,
    });

    expect(paymentGateway.confirmPayment).toHaveBeenCalledWith({
      paymentKey: "pay_test_key",
      orderId: "order_123",
      amount: 4900,
    });
  });

  it("updates the subscription and payment attempt when payment succeeds", async () => {
    const paymentGateway = {
      confirmPayment: vi.fn().mockResolvedValue({
        success: true,
        approvedAt: "2026-04-01T00:00:00.000Z",
      }),
    };
    const subscriptionRepository = {
      updateSubscription: vi.fn().mockResolvedValue(undefined),
    };
    const paymentAttemptRepository = {
      getAttemptById: vi.fn().mockResolvedValue({
        id: "attempt-1",
        orderId: "order_456",
        workspaceId: "workspace-1",
        initiatedByUserId: "user-1",
        planCode: "pro",
        amount: 2900,
        provider: "toss",
        status: "pending",
      }),
      updateAttemptStatus: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new ConfirmPaymentUseCase(
      paymentGateway,
      subscriptionRepository,
      paymentAttemptRepository,
    );

    await expect(
      useCase.execute({
        attemptId: "attempt-1",
        paymentKey: "pay_test_key",
        orderId: "order_456",
        amount: 2900,
        workspaceId: "workspace-1",
        planCode: "pro",
        userId: "user-1",
      }),
    ).resolves.toEqual({
      success: true,
      approvedAt: "2026-04-01T00:00:00.000Z",
    });

    expect(subscriptionRepository.updateSubscription).toHaveBeenCalledWith(
      "workspace-1",
      "pro",
      "active",
    );
    expect(paymentAttemptRepository.updateAttemptStatus).toHaveBeenCalledWith({
      attemptId: "attempt-1",
      status: "succeeded",
      paymentKey: "pay_test_key",
      rawPayload: {
        success: true,
        approvedAt: "2026-04-01T00:00:00.000Z",
      },
    });
  });

  it("marks the payment attempt as failed when confirmation throws", async () => {
    const paymentGateway = {
      confirmPayment: vi.fn().mockRejectedValue(new Error("card declined")),
    };
    const paymentAttemptRepository = {
      getAttemptById: vi.fn().mockResolvedValue({
        id: "attempt-2",
        orderId: "order_789",
        workspaceId: "workspace-1",
        initiatedByUserId: "user-1",
        planCode: "pro",
        amount: 2900,
        provider: "toss",
        status: "pending",
      }),
      updateAttemptStatus: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new ConfirmPaymentUseCase(
      paymentGateway,
      undefined,
      paymentAttemptRepository,
    );

    await expect(
      useCase.execute({
        attemptId: "attempt-2",
        paymentKey: "pay_test_key",
        orderId: "order_789",
        amount: 2900,
        userId: "user-1",
      }),
    ).rejects.toThrow("card declined");

    expect(paymentAttemptRepository.updateAttemptStatus).toHaveBeenCalledWith({
      attemptId: "attempt-2",
      status: "failed",
      paymentKey: "pay_test_key",
      failureCode: "confirmation_failed",
      failureMessage: "card declined",
    });
  });

  it("rejects confirmation for another user's payment attempt", async () => {
    const paymentGateway = {
      confirmPayment: vi.fn(),
    };
    const paymentAttemptRepository = {
      getAttemptById: vi.fn().mockResolvedValue({
        id: "attempt-3",
        orderId: "order_999",
        workspaceId: "workspace-1",
        initiatedByUserId: "user-owner",
        planCode: "pro",
        amount: 2900,
        provider: "toss",
        status: "pending",
      }),
      updateAttemptStatus: vi.fn(),
    };

    const useCase = new ConfirmPaymentUseCase(
      paymentGateway,
      undefined,
      paymentAttemptRepository,
    );

    await expect(
      useCase.execute({
        attemptId: "attempt-3",
        paymentKey: "pay_test_key",
        orderId: "order_999",
        amount: 2900,
        workspaceId: "workspace-1",
        planCode: "pro",
        userId: "user-2",
      }),
    ).rejects.toThrow();

    expect(paymentGateway.confirmPayment).not.toHaveBeenCalled();
  });
});
