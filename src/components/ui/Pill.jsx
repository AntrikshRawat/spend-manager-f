const PILL_VARIANTS = {
  glass: "sense-pill",
  blur: "sense-pill-glass",
  white: "rounded-pill bg-[var(--surface-white)] shadow-chip border border-glass-border",
  weak: "rounded-pill bg-glass-weak border border-glass-border shadow-inset",
};

/**
 * Pill — Base pill surface for search bars, status bars, now-playing/summary pills, and badges.
 */
export default function Pill({
  variant = "glass",
  as = "div",
  className = "",
  children,
  ...props
}) {
  const Tag = as;
  const variantClass = PILL_VARIANTS[variant] || PILL_VARIANTS.glass;

  return (
    <Tag className={`${variantClass} ${className}`.trim()} {...props}>
      {children}
    </Tag>
  );
}
