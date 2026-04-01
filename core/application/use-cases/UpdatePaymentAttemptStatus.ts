import {
  type IPaymentAttemptRepository,
  type UpdatePaymentAttemptStatusInput,
} from "@/core/application/ports/IPaymentAttemptRepository";
import {
  assertPaymentAttemptAccess,
  assertPaymentAttemptTransition,
} from "@/core/domain/policies/payment-attempt";

type ExecuteInput = UpdatePaymentAttemptStatusInput & {
  userId: string;
};

export class UpdatePaymentAttemptStatusUseCase {
  constructor(private paymentAttemptRepository: IPaymentAttemptRepository) {}

  async execute(input: ExecuteInput) {
    const attempt = await this.paymentAttemptRepository.getAttemptById(input.attemptId);

    if (!attempt) {
      throw new Error("Payment attempt was not found");
    }

    assertPaymentAttemptAccess(attempt, input.userId);
    assertPaymentAttemptTransition(attempt.status, input.status);

    await this.paymentAttemptRepository.updateAttemptStatus(input);
  }
}
