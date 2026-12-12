/** Deducto mark: a magnifying glass with a spark of an idea in the lens. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <circle cx="27" cy="27" r="14" fill="none" strokeWidth="5" className="stroke-primary-foreground" />
      <path d="M38 38l11 11" strokeWidth="6" strokeLinecap="round" className="stroke-primary-foreground" />
      <path d="M27 18l2.6 6.4L36 27l-6.4 2.6L27 36l-2.6-6.4L18 27l6.4-2.6z" className="fill-amber" />
    </svg>
  );
}
