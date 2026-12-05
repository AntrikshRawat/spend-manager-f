const AVATAR_SIZES = {
  xs: "w-7 h-7 text-[11px]",
  sm: "w-8 h-8 text-[12px]",
  md: "w-10 h-10 text-[13px]",
  lg: "w-14 h-14 text-[18px]",
  xl: "w-20 h-20 text-[24px]",
};

const AVATAR_TONES = {
  orb: "sense-orb text-[var(--text-on-accent)]",
  peach: "bg-pastel-peach text-ink",
  pink: "bg-pastel-pink text-ink",
  lavender: "bg-pastel-lavender text-ink",
  mint: "bg-pastel-mint text-ink",
  sky: "bg-pastel-sky text-ink",
  white: "bg-[var(--surface-white)] text-ink",
};

/**
 * Avatar — Circular avatar with 2px white border and soft shadow.
 */
export default function Avatar({
  name = "",
  src,
  alt,
  size = "md",
  tone = "peach",
  className = "",
  children,
}) {
  const sizeClass = AVATAR_SIZES[size] || AVATAR_SIZES.md;
  const toneClass = AVATAR_TONES[tone] || AVATAR_TONES.peach;
  const initial = name ? name.trim().charAt(0).toUpperCase() : "U";

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-pill border-2 border-[var(--image-border)] shadow-chip shrink-0 overflow-hidden font-semibold select-none ${sizeClass} ${toneClass} ${className}`.trim()}
    >
      {src ? (
        <img
          src={src}
          alt={alt || name || "Avatar"}
          className="w-full h-full object-cover"
        />
      ) : (
        children || initial
      )}
    </div>
  );
}
