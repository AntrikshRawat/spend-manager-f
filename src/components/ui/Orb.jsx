const ORB_SIZES = {
  sm: "w-4 h-4",
  md: "w-10 h-10",
  lg: "w-14 h-14",
};

/**
 * Orb — Signature warm coral-pink radial sphere with accent glow.
 * Sizes: sm (16px), md (40px), lg (56px).
 */
export default function Orb({
  size = "md",
  pulse = false,
  className = "",
  children,
  ...props
}) {
  const sizeClass = ORB_SIZES[size] || ORB_SIZES.md;

  return (
    <span
      className={`sense-orb inline-flex items-center justify-center shrink-0 select-none text-[var(--text-on-accent)] font-semibold ${sizeClass} ${
        pulse ? "sense-orb-pulse" : ""
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </span>
  );
}
