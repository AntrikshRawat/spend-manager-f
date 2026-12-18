import { useId } from "react";
import { LuChevronDown, LuSearch, LuX } from "react-icons/lu";
import {
  blockNonWholeNumberKey,
  blockNonWholeNumberPaste,
  sanitizeWholeNumber,
} from "../../functions/numberInput";

function FieldLabel({ htmlFor, icon: Icon, children }) {
  if (!children) return null;
  return (
    <label
      htmlFor={htmlFor}
      className="flex items-center gap-1.5 text-[12px] font-medium text-ink mb-2 pl-1"
    >
      {Icon && <Icon className="w-4 h-4 text-muted shrink-0" strokeWidth={1.6} />}
      <span>{children}</span>
    </label>
  );
}

function FieldError({ error, helperText }) {
  if (error) {
    return (
      <p className="mt-1.5 pl-2 text-[11px] font-medium text-error-text" role="alert">
        {error}
      </p>
    );
  }
  if (helperText) {
    return (
      <p className="mt-1.5 pl-2 text-[11px] font-normal text-muted">
        {helperText}
      </p>
    );
  }
  return null;
}

/**
 * Input — Pill glass input with optional label, leading/trailing icons, focus ring, and coral error state.
 */
export function Input({
  label,
  labelIcon,
  leadingIcon: LeadingIcon,
  leadingText,
  trailingIcon: TrailingIcon,
  trailingAction,
  error,
  helperText,
  id,
  disabled = false,
  className = "",
  inputClassName = "",
  onKeyDown,
  onPaste,
  onChange,
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;

  const isNumberInput = props.type === "number";
  const resolvedMin = isNumberInput
    ? props.min !== undefined && Number(props.min) >= 0
      ? props.min
      : "0"
    : props.min;

  const handleKeyDown = (e) => {
    if (isNumberInput) {
      blockNonWholeNumberKey(e);
    }
    if (!e.defaultPrevented) {
      onKeyDown?.(e);
    }
  };

  const handlePaste = (e) => {
    if (isNumberInput) {
      blockNonWholeNumberPaste(e);
    }
    if (!e.defaultPrevented) {
      onPaste?.(e);
    }
  };

  const handleChange = (e) => {
    if (isNumberInput) {
      const sanitized = sanitizeWholeNumber(e.target.value);
      if (e.target.value !== sanitized) {
        e.target.value = sanitized;
      }
    }
    onChange?.(e);
  };

  const hasLeading = Boolean(LeadingIcon || leadingText);
  const hasTrailing = Boolean(TrailingIcon || trailingAction);

  return (
    <div className={className}>
      <FieldLabel htmlFor={fieldId} icon={labelIcon}>
        {label}
      </FieldLabel>
      <div className="relative">
        {LeadingIcon && (
          <LeadingIcon
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"
            strokeWidth={1.6}
          />
        )}
        {!LeadingIcon && leadingText && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[14px] font-medium text-muted select-none">
            {leadingText}
          </span>
        )}
        <input
          id={fieldId}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={`sense-input w-full min-h-10 rounded-pill bg-glass-weak border text-[13px] text-ink placeholder:text-muted transition-all duration-200 shadow-inset ${
            hasLeading ? "pl-10" : "pl-4"
          } ${hasTrailing ? "pr-11" : "pr-4"} py-2.5 ${
            error ? "border-[var(--error-border)]" : "border-glass-border"
          } ${
            disabled
              ? "opacity-60 cursor-not-allowed"
              : "hover:bg-glass"
          } ${inputClassName}`.trim()}
          {...props}
          min={resolvedMin}
          step={isNumberInput ? "1" : props.step}
          inputMode={isNumberInput ? (props.inputMode ?? "numeric") : props.inputMode}
          pattern={isNumberInput ? (props.pattern ?? "[0-9]*") : props.pattern}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onChange={handleChange}
        />
        {trailingAction ? (
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
            {trailingAction}
          </div>
        ) : TrailingIcon ? (
          <TrailingIcon
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"
            strokeWidth={1.6}
          />
        ) : null}
      </div>
      <FieldError error={error} helperText={helperText} />
    </div>
  );
}

/**
 * Textarea — Rounded-md glass textarea with Sense focus ring and error state.
 */
export function Textarea({
  label,
  labelIcon,
  error,
  helperText,
  id,
  disabled = false,
  className = "",
  textareaClassName = "",
  rows = 3,
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <div className={className}>
      <FieldLabel htmlFor={fieldId} icon={labelIcon}>
        {label}
      </FieldLabel>
      <textarea
        id={fieldId}
        rows={rows}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className={`sense-input w-full rounded-tile bg-glass-weak border px-4 py-3 text-[13px] text-ink placeholder:text-muted transition-all duration-200 shadow-inset resize-y ${
          error ? "border-[var(--error-border)]" : "border-glass-border"
        } ${
          disabled ? "opacity-60 cursor-not-allowed" : "hover:bg-glass"
        } ${textareaClassName}`.trim()}
        {...props}
      />
      <FieldError error={error} helperText={helperText} />
    </div>
  );
}

/**
 * Select — Pill glass select with custom trailing chevron.
 */
export function Select({
  label,
  labelIcon,
  leadingIcon: LeadingIcon,
  error,
  helperText,
  id,
  disabled = false,
  className = "",
  selectClassName = "",
  children,
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <div className={className}>
      <FieldLabel htmlFor={fieldId} icon={labelIcon}>
        {label}
      </FieldLabel>
      <div className="relative">
        {LeadingIcon && (
          <LeadingIcon
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"
            strokeWidth={1.6}
          />
        )}
        <select
          id={fieldId}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={`sense-input w-full min-h-10 appearance-none rounded-pill bg-glass-weak border text-[13px] font-medium text-ink transition-all duration-200 shadow-inset cursor-pointer ${
            LeadingIcon ? "pl-10" : "pl-4"
          } pr-10 py-2.5 ${
            error ? "border-[var(--error-border)]" : "border-glass-border"
          } ${
            disabled ? "opacity-60 cursor-not-allowed" : "hover:bg-glass"
          } ${selectClassName}`.trim()}
          {...props}
        >
          {children}
        </select>
        <LuChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"
          strokeWidth={1.75}
        />
      </div>
      <FieldError error={error} helperText={helperText} />
    </div>
  );
}

/**
 * SearchInput — Pill search field with leading search icon and optional clear or trailing icons.
 */
export function SearchInput({
  value,
  onChange,
  onClear,
  placeholder = "Search...",
  glassBlur = false,
  trailingAction,
  className = "",
  inputClassName = "",
  ...props
}) {
  const surfaceClass = glassBlur ? "sense-pill-glass" : "bg-glass-weak border border-glass-border shadow-inset";

  return (
    <div className={`relative ${className}`.trim()}>
      <LuSearch
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted z-10"
        strokeWidth={1.6}
      />
      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`sense-input w-full min-h-10 rounded-pill ${surfaceClass} pl-10 ${
          (value && onClear) || trailingAction ? "pr-10" : "pr-4"
        } py-2 text-[13px] text-ink placeholder:text-muted transition-all duration-200 ${inputClassName}`.trim()}
        {...props}
      />
      {trailingAction ? (
        <div className="absolute right-2 top-1/2 -translate-y-1/2 z-10">
          {trailingAction}
        </div>
      ) : value && onClear ? (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-pill flex items-center justify-center text-muted hover:text-ink hover:bg-glass sense-focus-ring cursor-pointer z-10"
        >
          <LuX className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      ) : null}
    </div>
  );
}

export default Input;
