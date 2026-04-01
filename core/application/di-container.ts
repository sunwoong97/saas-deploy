import { User } from "@supabase/supabase-js";
import { SupabaseWorkspaceRepository } from "@/core/infrastructure/repositories/SupabaseWorkspaceRepository";
import { SupabaseNoteRepository } from "@/core/infrastructure/repositories/SupabaseNoteRepository";
import { GetWorkspaceContextUseCase } from "@/core/application/use-cases/GetWorkspaceContext";
import { GetDashboardDataUseCase } from "@/core/application/use-cases/GetDashboardData";
import { GetNoteDetailUseCase } from "@/core/application/use-cases/GetNoteDetail";
import { GetRecentNotesUseCase } from "@/core/application/use-cases/GetRecentNotes";
import {
  ConfirmPaymentUseCase,
  TossPaymentGateway,
} from "@/core/application/use-cases/ConfirmPayment";
import { SupabaseSubscriptionRepository } from "@/core/infrastructure/repositories/SupabaseSubscriptionRepository";
import { SupabasePaymentAttemptRepository } from "@/core/infrastructure/repositories/SupabasePaymentAttemptRepository";
import { CreateNoteUseCase } from "@/core/application/use-cases/CreateNote";
import { SaveNoteDraftUseCase } from "@/core/application/use-cases/SaveNoteDraft";
import { TogglePinnedNoteUseCase } from "@/core/application/use-cases/TogglePinnedNote";
import { DeleteNoteUseCase } from "@/core/application/use-cases/DeleteNote";
import { CreatePaymentAttemptUseCase } from "@/core/application/use-cases/CreatePaymentAttempt";
import { UpdatePaymentAttemptStatusUseCase } from "@/core/application/use-cases/UpdatePaymentAttemptStatus";
import { GetPaymentAttemptUseCase } from "@/core/application/use-cases/GetPaymentAttempt";
import { IssueBillingKeyAndChargeFirstPaymentUseCase } from "@/core/application/use-cases/IssueBillingKeyAndChargeFirstPayment";
import { CancelSubscriptionAtPeriodEndUseCase } from "@/core/application/use-cases/CancelSubscriptionAtPeriodEnd";
import {
  TossBillingAuthorizationGateway,
  TossBillingKeyManagementGateway,
  TossBillingKeyPaymentGateway,
} from "@/core/application/use-cases/TossBilling";

export function createUseCases(user: User) {
  const workspaceRepo = new SupabaseWorkspaceRepository(user);
  const noteRepo = new SupabaseNoteRepository();
  const subRepo = new SupabaseSubscriptionRepository();
  const paymentAttemptRepo = new SupabasePaymentAttemptRepository();
  const tossSecretKey = process.env.TOSS_SECRET_KEY ?? "";
  const tossBillingSecretKey =
    process.env.TOSS_BILLING_SECRET_KEY ?? tossSecretKey;

  return {
    getWorkspaceContextUseCase: new GetWorkspaceContextUseCase(workspaceRepo),
    getDashboardDataUseCase: new GetDashboardDataUseCase(workspaceRepo, noteRepo),
    getNoteDetailUseCase: new GetNoteDetailUseCase(workspaceRepo, noteRepo),
    getRecentNotesUseCase: new GetRecentNotesUseCase(workspaceRepo, noteRepo),
    createNoteUseCase: new CreateNoteUseCase(workspaceRepo, noteRepo),
    saveNoteDraftUseCase: new SaveNoteDraftUseCase(workspaceRepo, noteRepo),
    togglePinnedNoteUseCase: new TogglePinnedNoteUseCase(workspaceRepo, noteRepo),
    deleteNoteUseCase: new DeleteNoteUseCase(workspaceRepo, noteRepo),
    createPaymentAttemptUseCase: new CreatePaymentAttemptUseCase(paymentAttemptRepo),
    getPaymentAttemptUseCase: new GetPaymentAttemptUseCase(paymentAttemptRepo),
    updatePaymentAttemptStatusUseCase: new UpdatePaymentAttemptStatusUseCase(
      paymentAttemptRepo,
    ),
    confirmPaymentUseCase: new ConfirmPaymentUseCase(
      new TossPaymentGateway(tossSecretKey),
      subRepo,
      paymentAttemptRepo,
    ),
    issueBillingKeyAndChargeFirstPaymentUseCase:
      new IssueBillingKeyAndChargeFirstPaymentUseCase(
        new TossBillingAuthorizationGateway(tossBillingSecretKey),
        new TossBillingKeyPaymentGateway(tossBillingSecretKey),
        subRepo,
        paymentAttemptRepo,
      ),
    cancelSubscriptionAtPeriodEndUseCase: new CancelSubscriptionAtPeriodEndUseCase(
      workspaceRepo,
      subRepo,
      new TossBillingKeyManagementGateway(tossBillingSecretKey),
    ),
  };
}
