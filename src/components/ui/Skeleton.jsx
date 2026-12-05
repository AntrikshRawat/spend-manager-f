import Orb from "./Orb";

/**
 * Skeleton — Glass shimmer placeholder.
 */
export function Skeleton({ className = "", rounded = "chip" }) {
  const radiusClass =
    rounded === "pill"
      ? "rounded-pill"
      : rounded === "card"
      ? "rounded-card"
      : rounded === "tile"
      ? "rounded-tile"
      : "rounded-chip";

  return (
    <div
      className={`sense-shimmer ${radiusClass} ${className}`.trim()}
      aria-hidden="true"
    />
  );
}

/**
 * OrbLoader — Page/section loading state with pulsing Orb and muted status label.
 */
export function OrbLoader({
  label = "Loading...",
  sublabel,
  size = "lg",
  fullScreen = false,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center gap-4 ${
        fullScreen ? "min-h-[60vh]" : "py-12"
      } ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <Orb size={size} pulse />
      <div className="space-y-1">
        <p className="text-[14px] font-medium text-ink">{label}</p>
        {sublabel && <p className="text-[12px] text-muted">{sublabel}</p>}
      </div>
    </div>
  );
}

export default Skeleton;
