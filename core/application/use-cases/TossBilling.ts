export type BillingAuthorizationInput = {
  authKey: string;
  customerKey: string;
};

export type BillingAuthorizationResult = {
  billingKey: string;
  customerKey: string;
  card?: Record<string, unknown> | null;
} & Record<string, unknown>;

export type ChargeBillingKeyInput = {
  billingKey: string;
  customerKey: string;
  orderId: string;
  orderName: string;
  amount: number;
  customerEmail?: string;
  customerName?: string;
};

export type ChargeBillingKeyResult = {
  orderId?: string;
  paymentKey?: string;
  totalAmount?: number;
  approvedAt?: string;
  receipt?: {
    url?: string;
  } | null;
} & Record<string, unknown>;

type BillingErrorOptions = {
  code?: string;
  rawPayload?: Record<string, unknown>;
};

export interface IBillingAuthorizationGateway {
  issueBillingKey(
    input: BillingAuthorizationInput,
  ): Promise<BillingAuthorizationResult>;
}

export interface IBillingKeyPaymentGateway {
  chargeBillingKey(input: ChargeBillingKeyInput): Promise<ChargeBillingKeyResult>;
}

export interface IBillingKeyManagementGateway {
  deleteBillingKey(billingKey: string): Promise<void>;
}

export class BillingKeyAuthorizationError extends Error {
  code?: string;
  rawPayload?: Record<string, unknown>;

  constructor(message: string, options?: BillingErrorOptions) {
    super(message);
    this.name = "BillingKeyAuthorizationError";
    this.code = options?.code;
    this.rawPayload = options?.rawPayload;
  }
}

export class BillingKeyPaymentError extends Error {
  code?: string;
  rawPayload?: Record<string, unknown>;

  constructor(message: string, options?: BillingErrorOptions) {
    super(message);
    this.name = "BillingKeyPaymentError";
    this.code = options?.code;
    this.rawPayload = options?.rawPayload;
  }
}

export class BillingKeyDeletionError extends Error {
  code?: string;
  rawPayload?: Record<string, unknown>;

  constructor(message: string, options?: BillingErrorOptions) {
    super(message);
    this.name = "BillingKeyDeletionError";
    this.code = options?.code;
    this.rawPayload = options?.rawPayload;
  }
}

function createAuthorizationHeader(secretKey: string) {
  return `Basic ${Buffer.from(`${secretKey}:`).toString("base64")}`;
}

async function readJsonPayload(response: Response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return {
      message: text,
    };
  }
}

export class TossBillingAuthorizationGateway
  implements IBillingAuthorizationGateway
{
  constructor(private secretKey: string) {}

  async issueBillingKey(
    input: BillingAuthorizationInput,
  ): Promise<BillingAuthorizationResult> {
    const response = await fetch(
      "https://api.tosspayments.com/v1/billing/authorizations/issue",
      {
        method: "POST",
        headers: {
          Authorization: createAuthorizationHeader(this.secretKey),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(60_000),
      },
    );

    const payload = await readJsonPayload(response);

    if (!response.ok) {
      throw new BillingKeyAuthorizationError(
        typeof payload.message === "string"
          ? payload.message
          : "Billing key authorization failed",
        {
          code: typeof payload.code === "string" ? payload.code : undefined,
          rawPayload: payload,
        },
      );
    }

    return payload as BillingAuthorizationResult;
  }
}

export class TossBillingKeyPaymentGateway implements IBillingKeyPaymentGateway {
  constructor(private secretKey: string) {}

  async chargeBillingKey(
    input: ChargeBillingKeyInput,
  ): Promise<ChargeBillingKeyResult> {
    const response = await fetch(
      `https://api.tosspayments.com/v1/billing/${encodeURIComponent(input.billingKey)}`,
      {
        method: "POST",
        headers: {
          Authorization: createAuthorizationHeader(this.secretKey),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: input.amount,
          customerKey: input.customerKey,
          orderId: input.orderId,
          orderName: input.orderName,
          customerEmail: input.customerEmail,
          customerName: input.customerName,
        }),
        signal: AbortSignal.timeout(60_000),
      },
    );

    const payload = await readJsonPayload(response);

    if (!response.ok) {
      throw new BillingKeyPaymentError(
        typeof payload.message === "string"
          ? payload.message
          : "Billing key payment failed",
        {
          code: typeof payload.code === "string" ? payload.code : undefined,
          rawPayload: payload,
        },
      );
    }

    return payload as ChargeBillingKeyResult;
  }
}

export class TossBillingKeyManagementGateway
  implements IBillingKeyManagementGateway
{
  constructor(private secretKey: string) {}

  async deleteBillingKey(billingKey: string): Promise<void> {
    const response = await fetch(
      `https://api.tosspayments.com/v1/billing/${encodeURIComponent(billingKey)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: createAuthorizationHeader(this.secretKey),
        },
        signal: AbortSignal.timeout(60_000),
      },
    );

    const payload = await readJsonPayload(response);

    if (!response.ok) {
      throw new BillingKeyDeletionError(
        typeof payload.message === "string"
          ? payload.message
          : "Billing key deletion failed",
        {
          code: typeof payload.code === "string" ? payload.code : undefined,
          rawPayload: payload,
        },
      );
    }
  }
}
