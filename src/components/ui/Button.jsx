import { Link } from "react-router-dom";

const BUTTON_VARIANTS = {
  primary:
    "bg-[var(--surface-white)] text-ink border border-glass-border shadow-chip hover:bg-[var(--surface-white)] hover:shadow-soft",
  accent:
    "bg-accent text-[var(--text-on-accent)] border border-transparent shadow-accent hover:bg-accent-soft",
  secondary:
    "bg-glass text-ink border border-glass-border shadow-inset hover:bg-glass-strong hover:shadow-chip",
  ghost:
    "bg-transparent text-secondary border border-transparent hover:bg-glass-weak hover:text-ink",
  danger:
    "bg-[var(--error-bg)] text-error-text border border-[var(--error-border)] hover:bg-pastel-pink/40",
  icon:
    "bg-glass text-ink border border-glass-border shadow-inset hover:bg-glass-strong hover:shadow-chip",
};

const BUTTON_SIZES = {
  sm: "min-h-9 px-3.5 py-2 text-[12px]",
  md: "min-h-10 px-5 py-2.5 text-[13px]",
  lg: "min-h-11 px-6 py-3 text-[14px]",
};

const ICON_SIZES = {
  sm: "w-9 h-9 min-w-9 min-h-9 p-0",
  md: "w-10 h-10 min-w-10 min-h-10 p-0",
  lg: "w-11 h-11 min-w-11 min-h-11 p-0",
};

/**
 * Button — Sense pill/circle button primitive.
 * Supports primary (white pill), accent (filled orange), secondary (glass pill), ghost, danger, and icon circle.
 */
export default function Button({
  variant = "primary",
  size = "md",
  to,
  type = "button",
  disabled = false,
  loading = false,
  leadingIcon: LeadingIcon,
  trailingIcon: TrailingIcon,
  iconClassName = "",
  className = "",
  children,
  ...props
}) {
  const isIcon = variant === "icon";
  const variantClass = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary;
  const sizeClass = isIcon
    ? ICON_SIZES[size] || ICON_SIZES.md
    : BUTTON_SIZES[size] || BUTTON_SIZES.md;

  const baseClass = `inline-flex items-center justify-center gap-2 rounded-pill font-medium sense-interactive sense-focus-ring select-none ${variantClass} ${sizeClass} ${
    disabled || loading
      ? "opacity-50 !shadow-none cursor-not-allowed pointer-events-none"
      : "cursor-pointer"
  } ${className}`.trim();

  const spinner = (
    <span
      className="w-4 h-4 rounded-pill border-2 border-current border-t-transparent animate-spin shrink-0"
      aria-hidden="true"
    />
  );

  const content = (
    <>
      {loading ? (
        spinner
      ) : LeadingIcon ? (
        <LeadingIcon
          className={`w-4 h-4 shrink-0 ${
            variant === "primary" ? "text-accent" : ""
          } ${iconClassName}`.trim()}
          strokeWidth={1.6}
        />
      ) : null}
      {children}
      {!loading && TrailingIcon && (
        <TrailingIcon className="w-4 h-4 shrink-0" strokeWidth={1.6} />
      )}
    </>
  );

  if (to && !disabled) {
    return (
      <Link to={to} className={baseClass} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={baseClass}
      {...props}
    >
      {content}
    </button>
  );
}
