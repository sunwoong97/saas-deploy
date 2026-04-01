import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppSidebar } from "@/components/shared/AppSidebar";

afterEach(cleanup);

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

vi.mock("@/app/actions", () => ({
  signOutAction: vi.fn(),
}));

describe("navigation layout", () => {
  it("AppSidebar includes a link to note management", () => {
    render(<AppSidebar planCode="pro" workspaceName="Test Workspace" />);

    expect(screen.getByText(/노트 관리/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /노트 관리/ })).toHaveAttribute(
      "href",
      "/notes",
    );
  });

  it("AppSidebar links all documents to the dashboard", () => {
    render(<AppSidebar planCode="pro" workspaceName="Test Workspace" />);

    expect(screen.getByRole("link", { name: /모든 문서/ })).toHaveAttribute(
      "href",
      "/dashboard",
    );
  });
});
