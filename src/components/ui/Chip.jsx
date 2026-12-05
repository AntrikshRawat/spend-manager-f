/**
 * Chip — Filter/tab pill.
 * Active: solid white + --shadow-chip + charcoal text.
 * Inactive: translucent fill + thin border + muted text (11-12px).
 */
export function Chip({
  active = false,
  icon: Icon,
  onClick,
  type = "button",
  disabled = false,
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`inline-flex items-center justify-center gap-1.5 min-h-9 sm:min-h-10 px-4 py-2 rounded-pill text-[12px] leading-none sense-interactive sense-focus-ring cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        active
          ? "bg-[var(--surface-white)] text-ink font-semibold shadow-chip border border-transparent"
          : "bg-glass-weak text-muted font-medium border border-glass-border hover:bg-glass hover:text-ink"
      } ${className}`.trim()}
      {...props}
    >
      {Icon && (
        <Icon
          className={`w-3.5 h-3.5 shrink-0 ${active ? "text-accent" : "text-muted"}`}
          strokeWidth={1.6}
        />
      )}
      <span>{children}</span>
    </button>
  );
}

/**
 * TabGroup — Row of Sense filter/mode chips inside a subtle glass pill track or clean wrap.
 */
export function TabGroup({
  items = [],
  value,
  onChange,
  variant = "floating",
  className = "",
}) {
  const wrapperClass =
    variant === "track"
      ? "inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-card sm:rounded-pill bg-glass border border-glass-border shadow-inset"
      : "flex flex-wrap items-center gap-2";

  return (
    <div className={`${wrapperClass} ${className}`.trim()} role="tablist">
      {items.map((item) => {
        const isActive = item.value === value;
        return (
          <Chip
            key={item.value}
            role="tab"
            aria-selected={isActive}
            active={isActive}
            icon={item.icon}
            onClick={() => onChange?.(item.value)}
          >
            {item.label}
          </Chip>
        );
      })}
    </div>
  );
}

export default Chip;
