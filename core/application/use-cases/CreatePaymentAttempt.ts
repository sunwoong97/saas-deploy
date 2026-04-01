import { type IPaymentAttemptRepository } from "@/core/application/ports/IPaymentAttemptRepository";

type CreatePaymentAttemptInput = {
  workspaceId: string;
  initiatedByUserId: string;
  planCode: string;
  amount: number;
};

export class CreatePaymentAttemptUseCase {
  constructor(private paymentAttemptRepository: IPaymentAttemptRepository) {}

  async execute(input: CreatePaymentAttemptInput) {
    return this.paymentAttemptRepository.createAttempt({
      workspaceId: input.workspaceId,
      initiatedByUserId: input.initiatedByUserId,
      planCode: input.planCode,
      amount: input.amount,
      provider: "toss",
      status: "pending",
      orderId: `order_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`,
    });
  }
}
