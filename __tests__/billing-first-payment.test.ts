import { describe, expect, it, vi } from "vitest";
import { IssueBillingKeyAndChargeFirstPaymentUseCase } from "@/core/application/use-cases/IssueBillingKeyAndChargeFirstPayment";

describe("IssueBillingKeyAndChargeFirstPaymentUseCase", () => {
  it("issues a billing key, charges the first payment, and stores subscription billing details", async () => {
    const billingAuthorizationGateway = {
      issueBillingKey: vi.fn().mockResolvedValue({
        billingKey: "billing-key-1",
        customerKey: "customer-1",
        card: {
          issuerCode: "11",
        },
      }),
    };
    const billingPaymentGateway = {
      chargeBillingKey: vi.fn().mockResolvedValue({
        paymentKey: "pay_1",
        orderId: "order_123",
        totalAmount: 2900,
        approvedAt: "2026-04-01T00:00:00.000Z",
        currency: "KRW",
        receipt: {
          url: "https://example.com/receipt",
        },
      }),
    };
    const subscriptionRepository = {
      updateSubscription: vi.fn().mockResolvedValue(undefined),
    };
    const paymentAttemptRepository = {
      getAttemptById: vi.fn().mockResolvedValue({
        id: "attempt-1",
        orderId: "order_123",
        workspaceId: "workspace-1",
        initiatedByUserId: "user-1",
        planCode: "pro",
        amount: 2900,
        provider: "toss",
        status: "pending",
      }),
      updateAttemptStatus: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new IssueBillingKeyAndChargeFirstPaymentUseCase(
      billingAuthorizationGateway,
      billingPaymentGateway,
      subscriptionRepository,
      paymentAttemptRepository,
    );

    const result = await useCase.execute({
      attemptId: "attempt-1",
      userId: "user-1",
      workspaceId: "workspace-1",
      planCode: "pro",
      authKey: "auth_1",
      customerKey: "customer-1",
      orderId: "order_123",
      orderName: "Editorial Cloud Pro",
      amount: 2900,
      customerEmail: "team@example.com",
      customerName: "Team Admin",
    });

    expect(result.billing).toEqual(
      expect.objectContaining({
        billingKey: "billing-key-1",
        customerKey: "customer-1",
      }),
    );
    expect(result.payment).toEqual(
      expect.objectContaining({
        paymentKey: "pay_1",
        orderId: "order_123",
      }),
    );
    expect(billingAuthorizationGateway.issueBillingKey).toHaveBeenCalledWith({
      authKey: "auth_1",
      customerKey: "customer-1",
    });
    expect(billingPaymentGateway.chargeBillingKey).toHaveBeenCalledWith({
      billingKey: "billing-key-1",
      customerKey: "customer-1",
      orderId: "order_123",
      orderName: "Editorial Cloud Pro",
      amount: 2900,
      customerEmail: "team@example.com",
      customerName: "Team Admin",
    });
    expect(paymentAttemptRepository.updateAttemptStatus).toHaveBeenCalledWith({
      attemptId: "attempt-1",
      status: "succeeded",
      paymentKey: "pay_1",
      rawPayload: {
        billing: {
          billingKey: "billing-key-1",
          customerKey: "customer-1",
          card: {
            issuerCode: "11",
          },
        },
        payment: {
          paymentKey: "pay_1",
          orderId: "order_123",
          totalAmount: 2900,
          approvedAt: "2026-04-01T00:00:00.000Z",
          currency: "KRW",
          receipt: {
            url: "https://example.com/receipt",
          },
        },
      },
    });
    expect(subscriptionRepository.updateSubscription).toHaveBeenCalledWith(
      "workspace-1",
      "pro",
      "active",
      expect.objectContaining({
        providerCustomerId: "customer-1",
        providerSubscriptionId: "billing-key-1",
        currentPeriodStart: "2026-04-01T00:00:00.000Z",
        currentPeriodEnd: "2026-05-01T00:00:00.000Z",
        invoice: expect.objectContaining({
          status: "paid",
          amountDue: 2900,
          amountPaid: 2900,
          currency: "KRW",
          paidAt: "2026-04-01T00:00:00.000Z",
          receiptUrl: "https://example.com/receipt",
          providerInvoiceId: "pay_1",
        }),
      }),
    );
  });

  it("marks the payment attempt as failed when billing key issuance fails", async () => {
    const billingAuthorizationGateway = {
      issueBillingKey: vi
        .fn()
        .mockRejectedValue(new Error("billing authorization rejected")),
    };
    const billingPaymentGateway = {
      chargeBillingKey: vi.fn(),
    };
    const subscriptionRepository = {
      updateSubscription: vi.fn(),
    };
    const paymentAttemptRepository = {
      getAttemptById: vi.fn().mockResolvedValue({
        id: "attempt-2",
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

    const useCase = new IssueBillingKeyAndChargeFirstPaymentUseCase(
      billingAuthorizationGateway,
      billingPaymentGateway,
      subscriptionRepository,
      paymentAttemptRepository,
    );

    await expect(
      useCase.execute({
        attemptId: "attempt-2",
        userId: "user-1",
        workspaceId: "workspace-1",
        planCode: "pro",
        authKey: "auth_2",
        customerKey: "customer-2",
        orderId: "order_456",
        orderName: "Editorial Cloud Pro",
        amount: 2900,
      }),
    ).rejects.toThrow("billing authorization rejected");

    expect(paymentAttemptRepository.updateAttemptStatus).toHaveBeenCalledWith({
      attemptId: "attempt-2",
      status: "failed",
      failureCode: "billing_key_issue_failed",
      failureMessage: "billing authorization rejected",
      rawPayload: {
        message: "billing authorization rejected",
      },
    });
    expect(billingPaymentGateway.chargeBillingKey).not.toHaveBeenCalled();
    expect(subscriptionRepository.updateSubscription).not.toHaveBeenCalled();
  });
});
