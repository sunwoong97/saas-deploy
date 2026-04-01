import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@supabase/supabase-js";
import PaymentPage from "@/app/payment/page";
import { PaymentContent } from "@/app/payment/payment-content";

const mockRedirect = vi.fn();
const mockGetCurrentUser = vi.fn();
const mockExecute = vi.fn();

vi.mock("next/navigation", () => ({
  redirect: (target: string) => mockRedirect(target),
}));

vi.mock("@/lib/auth", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
}));

vi.mock("@/core/application/di-container", () => ({
  createUseCases: () => ({
    getWorkspaceContextUseCase: {
      execute: (...args: unknown[]) => mockExecute(...args),
    },
  }),
}));

vi.mock("@tosspayments/tosspayments-sdk", () => ({
  ANONYMOUS: "anonymous",
  loadTossPayments: () =>
    Promise.resolve({
      payment: () => ({
        requestBillingAuth: vi.fn(),
      }),
    }),
}));

describe("payment page", () => {
  beforeEach(() => {
    mockRedirect.mockReset();
    mockGetCurrentUser.mockReset();
    mockExecute.mockReset();
  });

  it("renders payment content and current gated plan message", () => {
    render(
      <PaymentContent
        profile={{
          id: "user-1",
          display_name: "Kim Editor",
          email: "kim@example.com",
          avatar_url: null,
        }}
        workspace={{
          id: "ws-1",
          name: "Editorial Cloud",
          planCode: "free",
          role: "owner",
        }}
      />,
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /결제가 완료되면.*노트 권한이 열립니다/s,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Kim Editor")).toBeInTheDocument();
    expect(screen.getByText("담당자")).toBeInTheDocument();
    expect(screen.getByText("추천")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "안전하게 결제하기" }),
    ).toBeInTheDocument();
  });

  it("redirects anonymous users", async () => {
    mockGetCurrentUser.mockResolvedValue(null);

    await PaymentPage();

    expect(mockRedirect).toHaveBeenCalledWith("/auth");
  });

  it("loads workspace context for an authenticated user", async () => {
    mockGetCurrentUser.mockResolvedValue({
      id: "user-2",
      email: "team@example.com",
      user_metadata: {},
    } satisfies Partial<User>);
    mockExecute.mockResolvedValue({
      profile: {
        id: "user-2",
        display_name: "Team Admin",
        email: "team@example.com",
        avatar_url: null,
      },
      workspace: {
        id: "ws-2",
        name: "AG Editorial",
        planCode: "pro",
        role: "admin",
      },
    });

    const view = await PaymentPage();
    render(view);

    expect(mockExecute).toHaveBeenCalledWith("user-2");
    expect(screen.getByText("AG Editorial")).toBeInTheDocument();
    expect(screen.getAllByText("선택한 플랜").length).toBeGreaterThan(0);
  });
});
