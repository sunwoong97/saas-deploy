import { ISubscriptionRepository } from "@/core/application/ports/ISubscriptionRepository";
import { IWorkspaceRepository } from "@/core/application/ports/IWorkspaceRepository";
import { hasPaidPlan } from "@/core/domain/policies/subscription-access";
import { IBillingKeyManagementGateway } from "@/core/application/use-cases/TossBilling";

const BILLING_MANAGER_ROLES = new Set(["owner", "admin"]);

export class SubscriptionCancellationPermissionError extends Error {
  constructor(message = "Only workspace owners or admins can cancel subscriptions.") {
    super(message);
    this.name = "SubscriptionCancellationPermissionError";
  }
}

export class SubscriptionCancellationNotFoundError extends Error {
  constructor(message = "A paid subscription could not be found for this workspace.") {
    super(message);
    this.name = "SubscriptionCancellationNotFoundError";
  }
}

export type CancelSubscriptionAtPeriodEndResult = {
  status: "scheduled" | "already_scheduled";
  accessEndsAt: string | null;
};

export class CancelSubscriptionAtPeriodEndUseCase {
  constructor(
    private workspaceRepository: IWorkspaceRepository,
    private subscriptionRepository: ISubscriptionRepository,
    private billingKeyManagementGateway: IBillingKeyManagementGateway,
  ) {}

  async execute(userId: string): Promise<CancelSubscriptionAtPeriodEndResult> {
    const context = await this.workspaceRepository.getWorkspaceContext(userId);

    if (!context) {
      throw new SubscriptionCancellationNotFoundError(
        "Workspace membership was not found.",
      );
    }

    if (!BILLING_MANAGER_ROLES.has(context.workspace.role)) {
      throw new SubscriptionCancellationPermissionError();
    }

    const subscription = await this.subscriptionRepository.getLatestSubscription(
      context.workspace.id,
    );

    if (!subscription || !hasPaidPlan(subscription.planCode)) {
      throw new SubscriptionCancellationNotFoundError();
    }

    if (subscription.cancelAtPeriodEnd) {
      return {
        status: "already_scheduled",
        accessEndsAt: subscription.currentPeriodEnd ?? null,
      };
    }

    if (subscription.billingKey) {
      await this.billingKeyManagementGateway.deleteBillingKey(
        subscription.billingKey,
      );
    }

    const cancelRequestedAt = new Date().toISOString();

    await this.subscriptionRepository.cancelSubscriptionAtPeriodEnd({
      subscriptionId: subscription.id,
      metadata: {
        ...subscription.metadata,
        billingKey: null,
        billing_key: null,
        cancelRequestedAt,
        cancelRequestedByUserId: userId,
      },
    });

    return {
      status: "scheduled",
      accessEndsAt: subscription.currentPeriodEnd ?? null,
    };
  }
}
