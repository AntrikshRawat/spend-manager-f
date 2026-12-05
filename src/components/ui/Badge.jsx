const BADGE_STYLES = {
  pink: "bg-[var(--tag-pink-bg)] text-ink",
  lavender: "bg-[var(--tag-lavender-bg)] text-ink",
  mint: "bg-[var(--tag-mint-bg)] text-ink",
  peach: "bg-[var(--tag-peach-bg)] text-ink",
  sky: "bg-[var(--tag-sky-bg)] text-ink",
  accent: "bg-[var(--tag-accent-bg)] text-ink",
  glass: "bg-glass text-ink",
};

/**
 * Badge / Tag — Small pill with pastel token fill and dark charcoal text.
 */
export default function Badge({
  variant = "peach",
  icon: Icon,
  className = "",
  children,
}) {
  const styleClass = BADGE_STYLES[variant] || BADGE_STYLES.peach;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill border border-glass-border text-[11px] font-medium leading-none ${styleClass} ${className}`.trim()}
    >
      {Icon && <Icon className="w-3 h-3 shrink-0 text-accent" strokeWidth={1.75} />}
      {children}
    </span>
  );
}
