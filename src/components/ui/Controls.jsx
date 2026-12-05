import { useId } from "react";
import { LuCheck } from "react-icons/lu";

/**
 * ProgressBar — Glass track with accent orange active fill.
 */
export function ProgressBar({
  value = 0,
  max = 100,
  label,
  showPercent = false,
  className = "",
}) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.max(0, Math.min(100, (Number(value) / safeMax) * 100));

  return (
    <div className={className}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between text-[11px] mb-1.5">
          {label && <span className="font-medium text-muted">{label}</span>}
          {showPercent && (
            <span className="font-semibold text-ink">{Math.round(pct)}%</span>
          )}
        </div>
      )}
      <div
        className="w-full h-2.5 rounded-pill bg-glass-weak border border-glass-border overflow-hidden shadow-inset"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-pill bg-accent shadow-accent transition-all duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Slider — Accent orange active range slider with glass track and white chip thumb.
 */
export function Slider({
  value = 0,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  label,
  className = "",
  ...props
}) {
  const id = useId();
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="block text-[12px] font-medium text-ink mb-2">
          {label}
        </label>
      )}
      <div className="relative flex items-center min-h-10">
        <div className="w-full h-2 rounded-pill bg-glass-weak border border-glass-border overflow-hidden shadow-inset">
          <div
            className="h-full rounded-pill bg-accent"
            style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
          />
        </div>
        <div
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-pill bg-[var(--surface-white)] border border-glass-border shadow-chip"
          style={{ left: `${Math.max(0, Math.min(100, pct))}%` }}
          aria-hidden="true"
        />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={onChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer sense-focus-ring"
          {...props}
        />
      </div>
    </div>
  );
}

/**
 * Switch — Accessible toggle switch with accent orange active track and white thumb.
 */
export function Switch({
  checked = false,
  onChange,
  label,
  disabled = false,
  className = "",
}) {
  const id = useId();
  return (
    <div className={`inline-flex items-center gap-3 min-h-10 ${className}`.trim()}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={`relative inline-flex items-center w-12 h-7 rounded-pill border transition-all duration-200 sense-focus-ring cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
          checked
            ? "bg-accent border-transparent shadow-accent"
            : "bg-glass-weak border-glass-border shadow-inset"
        }`}
      >
        <span
          className={`inline-block w-5 h-5 rounded-pill bg-[var(--surface-white)] shadow-chip transition-transform duration-200 ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
      {label && (
        <label htmlFor={id} className="text-[13px] font-medium text-ink cursor-pointer select-none">
          {label}
        </label>
      )}
    </div>
  );
}

/**
 * Checkbox — Accessible glass/accent checkbox with >=40px interactive target area.
 */
export function Checkbox({
  id,
  checked = false,
  onChange,
  onClick,
  label,
  disabled = false,
  className = "",
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <label
      htmlFor={fieldId}
      className={`inline-flex items-center gap-2.5 min-h-10 select-none ${
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      } ${className}`.trim()}
    >
      <span className="relative inline-flex items-center justify-center w-5 h-5 shrink-0">
        <input
          id={fieldId}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          onClick={onClick}
          disabled={disabled}
          className="peer sr-only"
          {...props}
        />
        <span className="w-5 h-5 sense-radius-checkbox border border-glass-border bg-glass-weak shadow-inset flex items-center justify-center transition-all duration-200 peer-checked:bg-accent peer-checked:border-transparent peer-checked:shadow-accent peer-focus-visible:shadow-[var(--focus-ring)] peer-focus-visible:border-[var(--focus-border)]">
          <LuCheck
            className={`w-3.5 h-3.5 text-[var(--text-on-accent)] transition-opacity duration-150 ${
              checked ? "opacity-100" : "opacity-0"
            }`}
            strokeWidth={2.4}
          />
        </span>
      </span>
      {label && <span className="text-[13px] font-medium text-ink">{label}</span>}
    </label>
  );
}

/**
 * Radio — Accessible glass/accent radio button with white center thumb.
 */
export function Radio({
  id,
  name,
  value,
  checked = false,
  onChange,
  label,
  disabled = false,
  className = "",
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <label
      htmlFor={fieldId}
      className={`inline-flex items-center gap-2.5 min-h-10 select-none ${
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      } ${className}`.trim()}
    >
      <span className="relative inline-flex items-center justify-center w-5 h-5 shrink-0">
        <input
          id={fieldId}
          type="radio"
          name={name}
          value={value}
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="peer sr-only"
          {...props}
        />
        <span className="w-5 h-5 rounded-pill border border-glass-border bg-glass-weak shadow-inset flex items-center justify-center transition-all duration-200 peer-checked:bg-accent peer-checked:border-transparent peer-checked:shadow-accent peer-focus-visible:shadow-[var(--focus-ring)] peer-focus-visible:border-[var(--focus-border)]">
          <span
            className={`w-2 h-2 rounded-pill bg-[var(--surface-white)] shadow-chip transition-transform duration-150 ${
              checked ? "scale-100" : "scale-0"
            }`}
          />
        </span>
      </span>
      {label && <span className="text-[13px] font-medium text-ink">{label}</span>}
    </label>
  );
}
