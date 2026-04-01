import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@supabase/supabase-js";
import PaymentDonePage from "@/app/payment/done/page";
import { PaymentDoneContent } from "@/app/payment/done/payment-done-content";

const mockRedirect = vi.fn();
const mockGetCurrentUser = vi.fn();

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  redirect: (target: string) => mockRedirect(target),
}));

vi.mock("@/lib/auth", () => ({
  createDevelopmentUser: () => ({
    id: "test-user-id",
    email: "test@example.com",
    user_metadata: { display_name: "Test User" },
  }),
  getCurrentUser: () => mockGetCurrentUser(),
}));

describe("payment done page", () => {
  beforeEach(() => {
    mockRedirect.mockReset();
    mockGetCurrentUser.mockReset();
  });

  it("renders success content from the payment summary", () => {
    render(
      <PaymentDoneContent
        profile={{
          id: "user-1",
          display_name: "Kim Editor",
          email: "kim@example.com",
          avatar_url: null,
        }}
        result={{
          success: true,
          summary: {
            planCode: "enterprise",
            amount: 50000,
            nextBillingDateLabel: "2026년 5월 1일",
            paymentMethodLabel: "토스페이먼츠",
            receiptUrl: "https://example.com/receipt",
          },
        }}
      />,
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "결제가 완료되었습니다",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Kim Editor/)).toBeInTheDocument();
    expect(screen.getAllByText("Enterprise 플랜").length).toBeGreaterThan(0);
    expect(screen.getByText("₩50,000")).toBeInTheDocument();
    expect(screen.getByText("승인됨")).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "대시보드로 이동하기",
      }),
    ).toHaveAttribute("href", "/dashboard");
    expect(
      screen.getByRole("link", {
        name: "영수증 보기 및 다운로드",
      }),
    ).toHaveAttribute("href", "https://example.com/receipt");
  });

  it("redirects anonymous users outside development", async () => {
    mockGetCurrentUser.mockResolvedValue(null);

    await PaymentDonePage();

    expect(mockRedirect).toHaveBeenCalledWith("/auth");
  });

  it("renders the development fallback profile", async () => {
    mockGetCurrentUser.mockResolvedValue(null);
    const previousNodeEnv = process.env.NODE_ENV;
    vi.stubEnv("NODE_ENV", "development");

    const view = await PaymentDonePage();
    render(view);

    expect(screen.getByText(/Test User/)).toBeInTheDocument();

    if (previousNodeEnv === undefined) {
      vi.unstubAllEnvs();
    } else {
      vi.stubEnv("NODE_ENV", previousNodeEnv);
    }
  });

  it("renders the authenticated user's name", async () => {
    mockGetCurrentUser.mockResolvedValue({
      id: "user-2",
      email: "team@example.com",
      user_metadata: {
        name: "Editorial Team",
        full_name: "Editorial Team",
      },
    } satisfies Partial<User>);

    const view = await PaymentDonePage();
    render(view);

    expect(screen.getByText(/Editorial Team/)).toBeInTheDocument();
  });
});
