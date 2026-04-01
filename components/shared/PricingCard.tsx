import Link from "next/link";
import { FeatureCheckItem } from "@/components/shared/FeatureCheckItem";
import { SectionBadge } from "@/components/shared/SectionBadge";

type PricingCardProps = {
  title: string;
  price: string;
  cadence?: string;
  features: string[];
  ctaHref: string;
  ctaLabel: string;
  mostPopular?: boolean;
  contactId?: string;
};

export function PricingCard({
  title,
  price,
  cadence,
  features,
  ctaHref,
  ctaLabel,
  mostPopular = false,
  contactId,
}: PricingCardProps) {
  const ctaClassName = mostPopular
    ? "landing-primary-button block py-3 text-center"
    : "block rounded-2xl border border-[var(--color-outline-variant)] py-3 text-center font-bold text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface)]";

  return (
    <article
      className={
        mostPopular
          ? "relative scale-[1.02] overflow-hidden rounded-[2rem] border-2 border-[var(--color-primary)] bg-white p-10 shadow-2xl"
          : "rounded-[2rem] border border-black/5 bg-white p-10"
      }
    >
      {mostPopular ? (
        <div className="absolute right-0 top-0">
          <SectionBadge variant="primary">
            {"\uAC00\uC7A5 \uC778\uAE30 \uC788\uB294 \uD50C\uB79C"}
          </SectionBadge>
        </div>
      ) : null}
      <h3
        className={`mb-2 font-headline text-xl font-bold ${
          mostPopular ? "text-[var(--color-primary)]" : ""
        }`}
      >
        {title}
      </h3>
      <div className="mb-6 font-headline text-4xl font-extrabold">
        {price}
        {cadence ? (
          <span className="ml-1 text-sm font-medium text-[var(--color-outline)]">
            {cadence}
          </span>
        ) : null}
      </div>
      <ul
        className={`mb-10 space-y-4 text-sm ${
          mostPopular
            ? "font-medium text-[var(--color-on-surface)]"
            : "text-[var(--color-outline)]"
        }`}
      >
        {features.map((feature) => (
          <li key={feature}>
            <FeatureCheckItem label={feature} />
          </li>
        ))}
      </ul>
      {ctaHref.startsWith("mailto:") ? (
        <a className={ctaClassName} href={ctaHref} id={contactId}>
          {ctaLabel}
        </a>
      ) : (
        <Link className={ctaClassName} href={ctaHref}>
          {ctaLabel}
        </Link>
      )}
    </article>
  );
}
