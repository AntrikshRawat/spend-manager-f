import { NavLink } from "react-router-dom";

/**
 * NavSectionLabel — Uppercase 9-10px muted sidebar/group header.
 */
export function NavSectionLabel({ children, className = "" }) {
  return (
    <p
      className={`px-3 pt-2 pb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-muted select-none ${className}`.trim()}
    >
      {children}
    </p>
  );
}

/**
 * NavItem — ~40px pill nav item.
 * Inactive: muted gray icon and text.
 * Active: solid white pill, --shadow-chip, accent icon, semibold charcoal text.
 */
export function NavItem({
  to,
  icon: Icon,
  label,
  active,
  end = false,
  stacked = false,
  onClick,
  badge,
  className = "",
}) {
  const renderInner = (isActive) => (
    <>
      {Icon && (
        <Icon
          className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
            isActive ? "text-accent" : "text-muted group-hover:text-ink"
          }`}
          strokeWidth={1.65}
        />
      )}
      <span
        className={
          stacked
            ? "truncate max-w-full text-center leading-tight"
            : "flex-1 truncate text-left"
        }
      >
        {label}
      </span>
      {badge}
    </>
  );

  const getClasses = (isActive) =>
    `group flex items-center ${
      stacked
        ? "flex-col justify-center gap-1 min-h-11 px-2 py-1.5 text-[10px]"
        : "gap-3 min-h-10 px-4 py-2 text-[13px]"
    } rounded-pill sense-interactive sense-focus-ring cursor-pointer ${
      isActive
        ? "bg-[var(--surface-white)] text-ink font-semibold shadow-chip"
        : "text-muted font-normal hover:bg-glass-weak hover:text-ink"
    } ${className}`.trim();

  if (to) {
    return (
      <NavLink
        to={to}
        end={end}
        onClick={onClick}
        className={({ isActive }) =>
          getClasses(active !== undefined ? active : isActive)
        }
      >
        {({ isActive }) => renderInner(active !== undefined ? active : isActive)}
      </NavLink>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full ${getClasses(Boolean(active))}`}
    >
      {renderInner(Boolean(active))}
    </button>
  );
}

export default NavItem;
