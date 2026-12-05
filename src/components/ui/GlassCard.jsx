const VARIANT_CLASSES = {
  default: "sense-glass",
  strong: "sense-glass-strong",
  weak: "sense-glass-weak",
  popup: "sense-glass-popup",
};

const PADDING_CLASSES = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

/**
 * GlassCard — Primary glassmorphic bento surface.
 * Variants: default (main panels), strong (elevated cards), weak (nested inside glass, no extra blur), popup (high-legibility overlays/menus/modals).
 */
export default function GlassCard({
  variant = "default",
  hover = false,
  dotTexture = false,
  padding = "md",
  as = "div",
  className = "",
  children,
  ...props
}) {
  const Tag = as;
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.default;
  const paddingClass = PADDING_CLASSES[padding] ?? PADDING_CLASSES.md;
  const hoverClass = hover ? "sense-card-lift" : "";
  const dotClass = dotTexture ? "dot-texture" : "";

  return (
    <Tag
      className={`${variantClass} ${paddingClass} ${hoverClass} ${dotClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </Tag>
  );
}
