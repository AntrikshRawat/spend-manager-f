import { Link } from "react-router-dom";
import { LuArrowUpRight } from "react-icons/lu";

const ARTWORK_CLASSES = {
  peach: "sense-art-peach",
  pink: "sense-art-pink",
  mint: "sense-art-mint",
  lavender: "sense-art-lavender",
  sky: "sense-art-sky",
  sunset: "sense-art-sunset",
};

/**
 * ImageCard / FeatureCard — Hero tiles, category tiles, and dashboard shortcuts.
 * 4px near-opaque white border, 28px radius, blurred pastel gradient artwork, bottom 45% frosted fade.
 */
export default function ImageCard({
  title,
  subtitle,
  artwork = "peach",
  to,
  onClick,
  showAction = false,
  actionLabel,
  badge,
  className = "",
  children,
}) {
  const artClass = ARTWORK_CLASSES[artwork] || ARTWORK_CLASSES.peach;
  const isInteractive = Boolean(to || onClick);

  const content = (
    <>
      {/* Full-bleed blurred pastel artwork layer */}
      <div
        className={`absolute inset-0 ${artClass} scale-110 blur-md transition-transform duration-300 group-hover:scale-125`}
        aria-hidden="true"
      />

      {/* Optional custom top/center artwork or content */}
      {children && <div className="relative z-10 h-full">{children}</div>}

      {/* Optional top badge */}
      {badge && <div className="absolute top-4 left-4 z-20">{badge}</div>}

      {/* Bottom frosted white fade */}
      <div
        className="sense-image-card-fade pointer-events-none absolute inset-x-0 bottom-0 h-[55%] z-10"
        aria-hidden="true"
      />

      {/* Bottom label and optional circular action button */}
      {(title || subtitle || showAction) && (
        <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-4 sm:p-5">
          <div className="min-w-0">
            {title && (
              <p className="text-[14px] font-medium text-ink leading-snug truncate">
                {title}
              </p>
            )}
            {subtitle && (
              <p className="text-[11px] font-normal text-secondary mt-0.5 line-clamp-2">
                {subtitle}
              </p>
            )}
          </div>
          {showAction && (
            <span
              className="shrink-0 w-9 h-9 rounded-pill bg-[var(--surface-white)] shadow-chip flex items-center justify-center text-accent transition-transform duration-200 group-hover:scale-105"
              aria-label={actionLabel || title || "Open"}
            >
              <LuArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
            </span>
          )}
        </div>
      )}
    </>
  );

  const sharedClass = `group sense-image-card sense-card-lift block text-left ${
    isInteractive ? "cursor-pointer sense-focus-ring" : ""
  } ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={sharedClass}>
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`w-full ${sharedClass}`}>
        {content}
      </button>
    );
  }

  return <div className={sharedClass}>{content}</div>;
}
