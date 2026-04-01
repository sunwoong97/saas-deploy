import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppSidebar } from "@/components/shared/AppSidebar";
import { FeatureCheckItem } from "@/components/shared/FeatureCheckItem";
import { NoteCard } from "@/components/shared/NoteCard";
import { PlanBadge } from "@/components/shared/PlanBadge";
import { PricingCard } from "@/components/shared/PricingCard";
import { SectionBadge } from "@/components/shared/SectionBadge";
import { TestimonialCard } from "@/components/shared/TestimonialCard";
import { UserAvatar } from "@/components/shared/UserAvatar";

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

describe("shared components", () => {
  it("renders representative shared UI", () => {
    render(
      <div>
        <PlanBadge planCode="free" />
        <UserAvatar displayName={"\uAE40\uC5D0\uB514\uD130"} />
        <FeatureCheckItem label={"\uBB34\uC81C\uD55C \uB3D9\uAE30\uD654"} />
        <SectionBadge variant="primary">{"\uC2E0\uADDC \uBC84\uC804 2.0"}</SectionBadge>
        <NoteCard
          accentClassName="bg-slate-100 text-slate-900"
          coverImageUrl={null}
          featured={false}
          note={{
            id: "note-3",
            title: "\uACF5\uD1B5 \uCEF4\uD3EC\uB10C\uD2B8 \uBD84\uB9AC",
            excerpt:
              "\uC911\uBCF5 \uCE74\uB4DC \uB9C8\uD06C\uC5C5\uC744 \uC7AC\uC0AC\uC6A9 \uAC00\uB2A5\uD55C UI\uB85C \uC774\uB3D9\uD569\uB2C8\uB2E4.",
            attachmentCount: 1,
            tagNames: ["\uB9AC\uD329\uD130\uB9C1"],
            isFavorite: false,
          }}
          timeAgo={"\u0032\uC2DC\uAC04 \uC804"}
        />
        <PricingCard
          ctaHref="/auth"
          ctaLabel={"\uBB34\uB8CC\uB85C \uC2DC\uC791\uD558\uAE30"}
          features={[
            "\uBB34\uC81C\uD55C \uB3D9\uAE30\uD654",
            "\uC758\uBBF8 \uAE30\uBC18 \uAC80\uC0C9",
          ]}
          mostPopular
          price={"\uBB34\uB8CC"}
          title={"\uC2A4\uD0C0\uD130"}
        />
        <TestimonialCard
          avatarUrl="https://example.com/avatar.png"
          name={"\uD55C\uC5D0\uB514\uD130"}
          quote={
            "\uACF5\uD1B5 \uCE74\uB4DC\uB85C \uD398\uC774\uC9C0 \uB9C8\uD06C\uC5C5\uC774 \uD6E8\uC52C \uAE54\uB054\uD574\uC84C\uC2B5\uB2C8\uB2E4."
          }
          role={"\uCD1D\uAD04 \uD3B8\uC9D1\uC790"}
        />
        <AppSidebar
          currentNoteId="note-2"
          planCode="pro"
          recentNotes={[
            { id: "note-1", title: "\uCD08\uC548 \uAC1C\uC694" },
            { id: "note-2", title: "\uCD9C\uC2DC \uACC4\uD68D" },
          ]}
          workspaceName="Editorial Cloud"
        />
      </div>,
    );

    expect(screen.getByText("\uC2A4\uD0C0\uD130 \uD50C\uB79C")).toBeInTheDocument();
    expect(screen.getByText("\uAE40")).toBeInTheDocument();
    expect(screen.getAllByText("\uBB34\uC81C\uD55C \uB3D9\uAE30\uD654").length).toBeGreaterThan(0);
    expect(screen.getByText("\uC2E0\uADDC \uBC84\uC804 2.0")).toBeInTheDocument();
    expect(screen.getByText("\uACF5\uD1B5 \uCEF4\uD3EC\uB10C\uD2B8 \uBD84\uB9AC")).toBeInTheDocument();
    expect(screen.getByText("\uAC00\uC7A5 \uC778\uAE30 \uC788\uB294 \uD50C\uB79C")).toBeInTheDocument();
    expect(
      screen.getByText(
        /"\uACF5\uD1B5 \uCE74\uB4DC\uB85C \uD398\uC774\uC9C0 \uB9C8\uD06C\uC5C5\uC774 \uD6E8\uC52C \uAE54\uB054\uD574\uC84C\uC2B5\uB2C8\uB2E4\."/,
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Editorial Cloud").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("\uD504\uB9AC\uBBF8\uC5C4 \uD50C\uB79C")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "\uCD9C\uC2DC \uACC4\uD68D" })).toHaveAttribute(
      "href",
      "/notes/note-2",
    );
    expect(screen.getByText("\uACF5\uD1B5 \uCEF4\uD3EC\uB10C\uD2B8 \uBD84\uB9AC").closest("a")).toHaveAttribute(
      "href",
      "/notes/note-3",
    );
  });
});
