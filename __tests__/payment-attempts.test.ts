import { describe, expect, it, vi } from "vitest";
import { CreatePaymentAttemptUseCase } from "@/core/application/use-cases/CreatePaymentAttempt";

describe("CreatePaymentAttemptUseCase", () => {
  it("creates a pending payment attempt", async () => {
    const paymentAttemptRepository = {
      createAttempt: vi.fn().mockResolvedValue({
        id: "attempt-1",
        orderId: "order_123",
        status: "pending",
      }),
    };

    const useCase = new CreatePaymentAttemptUseCase(paymentAttemptRepository);

    await expect(
      useCase.execute({
        workspaceId: "workspace-1",
        initiatedByUserId: "user-1",
        planCode: "pro",
        amount: 2900,
      }),
    ).resolves.toEqual({
      id: "attempt-1",
      orderId: "order_123",
      status: "pending",
    });

    expect(paymentAttemptRepository.createAttempt).toHaveBeenCalledWith({
      workspaceId: "workspace-1",
      initiatedByUserId: "user-1",
      planCode: "pro",
      amount: 2900,
      provider: "toss",
      status: "pending",
      orderId: expect.stringMatching(/^order_/),
    });
  });
});
