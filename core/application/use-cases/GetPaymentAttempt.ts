import { IPaymentAttemptRepository } from "@/core/application/ports/IPaymentAttemptRepository";
import { assertPaymentAttemptAccess } from "@/core/domain/policies/payment-attempt";

export class GetPaymentAttemptUseCase {
  constructor(private paymentAttemptRepository: IPaymentAttemptRepository) {}

  async execute(attemptId: string, userId: string) {
    const attempt = await this.paymentAttemptRepository.getAttemptById(attemptId);

    if (!attempt) {
      throw new Error("Payment attempt was not found");
    }

    assertPaymentAttemptAccess(attempt, userId);
    return attempt;
  }
}
