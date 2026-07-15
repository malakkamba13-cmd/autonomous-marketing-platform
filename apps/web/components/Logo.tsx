import Link from "next/link";
import type { ComponentProps } from "react";

type LinkHref = ComponentProps<typeof Link>["href"];

/**
 * AMP brand mark — placeholder logo (monogram in a rounded tile) plus an
 * optional wordmark. Company name and tagline are placeholders until the real
 * brand is confirmed. Not derived from any external asset.
 */
export function Logo({
  withWordmark = true,
  href = "/",
  className = "",
}: {
  withWordmark?: boolean;
  href?: LinkHref;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label="AMP Roofing home"
    >
      <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 shadow-glow transition-transform group-hover:scale-105">
        <span className="absolute inset-0 rounded-xl bg-white/10 opacity-0 transition-opacity group-hover:opacity-100" />
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {/* stylized "A" monogram */}
          <path d="M5 19 L12 5 L19 19" />
          <path d="M8.5 13 H15.5" />
        </svg>
      </span>
      {withWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-tight text-ink">
            AMP
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted">
            Roofing
          </span>
        </span>
      )}
    </Link>
  );
}
