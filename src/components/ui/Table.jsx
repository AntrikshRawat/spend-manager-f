import GlassCard from "./GlassCard";

/**
 * TableContainer — GlassCard wrapper for tabular/list views.
 */
export function TableContainer({ className = "", children, ...props }) {
  return (
    <GlassCard
      variant="default"
      padding="none"
      className={`overflow-hidden ${className}`.trim()}
      {...props}
    >
      {children}
    </GlassCard>
  );
}

/**
 * TableHeader — 11px uppercase muted header row with hairline white divider.
 */
export function TableHeader({ className = "", children }) {
  return (
    <div
      className={`border-b sense-divider bg-glass-weak text-[11px] font-medium uppercase tracking-[0.06em] text-muted ${className}`.trim()}
    >
      {children}
    </div>
  );
}

/**
 * TableRow — ~48px min-height row with hairline white divider and --glass-weak hover.
 */
export function TableRow({ className = "", children, ...props }) {
  return (
    <div
      className={`min-h-12 border-b sense-divider last:border-b-0 hover:bg-glass-weak transition-colors duration-200 ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export default TableContainer;
