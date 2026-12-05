import { Link } from "react-router-dom";
import { LuBookmark } from "react-icons/lu";

const ARTWORK_CLASSES = {
  peach: "sense-art-peach",
  pink: "sense-art-pink",
  mint: "sense-art-mint",
  lavender: "sense-art-lavender",
  sky: "sense-art-sky",
  sunset: "sense-art-sunset",
};

/**
 * MediaMiniCard — 20px radius full-bleed pastel art, small white rounded-square badge top-right,
 * caption (title + muted subtitle) placed below the card.
 */
export default function MediaMiniCard({
  title,
  subtitle,
  artwork = "sunset",
  icon = LuBookmark,
  to,
  onClick,
  className = "",
}) {
  const Icon = icon;
  const artClass = ARTWORK_CLASSES[artwork] || ARTWORK_CLASSES.sunset;

  const inner = (
    <div className={`group ${className}`.trim()}>
      <div className="relative aspect-square w-full overflow-hidden rounded-tile border border-glass-border shadow-soft sense-card-lift">
        <div
          className={`absolute inset-0 ${artClass} scale-110 blur-sm transition-transform duration-300 group-hover:scale-125`}
          aria-hidden="true"
        />
        <span
          className="absolute top-3 right-3 w-7 h-7 sense-radius-badge-sq bg-[var(--surface-white)] shadow-chip flex items-center justify-center text-ink"
          aria-hidden="true"
        >
          <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
        </span>
      </div>
      {(title || subtitle) && (
        <div className="mt-2.5 px-0.5">
          {title && (
            <p className="text-[13px] font-medium text-ink leading-snug truncate">
              {title}
            </p>
          )}
          {subtitle && (
            <p className="text-[11px] font-normal text-muted mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block sense-focus-ring rounded-tile">
        {inner}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="block w-full text-left sense-focus-ring rounded-tile"
      >
        {inner}
      </button>
    );
  }

  return inner;
}
