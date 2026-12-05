/**
 * Divider — 1px rgba(255,255,255,0.7) hairline divider (never gray).
 */
export default function Divider({ label, className = "" }) {
  if (label) {
    return (
      <div className={`flex items-center gap-3 ${className}`.trim()}>
        <div className="flex-1 border-t sense-divider" />
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
          {label}
        </span>
        <div className="flex-1 border-t sense-divider" />
      </div>
    );
  }

  return <hr className={`border-0 border-t sense-divider ${className}`.trim()} />;
}
