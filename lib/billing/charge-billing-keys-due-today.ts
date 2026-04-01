import "server-only";
import { ChargeDueBillingKeysUseCase } from "@/core/application/use-cases/ChargeDueBillingKeys";
import { TossBillingKeyPaymentGateway } from "@/core/application/use-cases/TossBilling";
import { SupabaseRecurringBillingRepository } from "@/core/infrastructure/repositories/SupabaseRecurringBillingRepository";

type ChargeBillingKeysDueTodayInput = {
  date?: Date;
  timeZone?: string;
};

export async function chargeBillingKeysDueToday(
  input: ChargeBillingKeysDueTodayInput = {},
) {
  const secretKey =
    process.env.TOSS_BILLING_SECRET_KEY ?? process.env.TOSS_SECRET_KEY;

  if (!secretKey) {
    throw new Error("Missing TOSS_BILLING_SECRET_KEY or TOSS_SECRET_KEY");
  }

  const useCase = new ChargeDueBillingKeysUseCase(
    new TossBillingKeyPaymentGateway(secretKey),
    new SupabaseRecurringBillingRepository(),
  );

  return useCase.execute({
    date: input.date,
    timeZone: input.timeZone ?? "Asia/Seoul",
  });
}
