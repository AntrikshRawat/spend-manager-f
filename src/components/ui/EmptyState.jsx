import Orb from "./Orb";
import Button from "./Button";

/**
 * EmptyState — Centered Orb or icon/artwork, muted copy, and optional single pill CTA.
 */
export default function EmptyState({
  title,
  description,
  icon: Icon,
  actionLabel,
  onAction,
  actionTo,
  className = "",
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-12 px-6 ${className}`.trim()}>
      <div className="relative mb-5">
        <Orb size="lg" className="opacity-95">
          {Icon && <Icon className="w-6 h-6 text-[var(--text-on-accent)]" strokeWidth={1.6} />}
        </Orb>
      </div>
      {title && (
        <h3 className="text-[18px] font-semibold text-ink mb-1.5">{title}</h3>
      )}
      {description && (
        <p className="text-[13px] text-muted max-w-sm leading-relaxed mb-6">
          {description}
        </p>
      )}
      {actionLabel && (actionTo || onAction) && (
        <Button variant="primary" to={actionTo} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
