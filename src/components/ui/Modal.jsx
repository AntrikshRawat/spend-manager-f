import { useEffect } from "react";
import { createPortal } from "react-dom";
import { LuX } from "react-icons/lu";
import GlassCard from "./GlassCard";
import Button from "./Button";

const MAX_WIDTHS = {
  xs: "max-w-xs",
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
};

/**
 * Modal — High-legibility frosted glass modal rendered via portal over a blurred backdrop overlay.
 */
export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  maxWidth = "md",
  closeOnBackdrop = true,
  showCloseButton = true,
  footer,
  className = "",
  bodyClassName = "",
  children,
}) {
  useEffect(() => {
    if (!isOpen || !onClose) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const widthClass = MAX_WIDTHS[maxWidth] || MAX_WIDTHS.md;

  const modalContent = (
    <div
      className="fixed inset-0 z-[9990] flex items-center justify-center p-4 sense-backdrop sense-enter"
      role="dialog"
      aria-modal="true"
      onClick={closeOnBackdrop && onClose ? onClose : undefined}
    >
      <GlassCard
        variant="popup"
        padding="none"
        className={`w-full ${widthClass} max-h-[90vh] flex flex-col overflow-hidden ${className}`.trim()}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || showCloseButton) && (
          <div className="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-6 py-4 sm:py-5 border-b sense-divider">
            <div className="flex items-center gap-3 min-w-0">
              {icon && <div className="shrink-0">{icon}</div>}
              <div className="min-w-0">
                {title && (
                  <h2 className="text-[17px] sm:text-[18px] font-semibold text-ink truncate">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-[12px] text-secondary mt-0.5 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            {showCloseButton && onClose && (
              <Button
                variant="icon"
                size="sm"
                onClick={onClose}
                aria-label="Close modal"
              >
                <LuX className="w-4 h-4" strokeWidth={1.75} />
              </Button>
            )}
          </div>
        )}

        <div className={`flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 ${bodyClassName}`.trim()}>
          {children}
        </div>

        {footer && (
          <div className="shrink-0 px-5 sm:px-6 py-4 border-t sense-divider bg-[var(--glass-popup-inner)]">
            {footer}
          </div>
        )}
      </GlassCard>
    </div>
  );

  if (typeof document !== "undefined") {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
}

/**
 * PopoverSurface — High-legibility frosted glass surface for dropdowns, menus, and tooltips.
 */
export function PopoverSurface({ className = "", children, ...props }) {
  return (
    <GlassCard
      variant="popup"
      padding="none"
      className={`overflow-hidden ${className}`.trim()}
      {...props}
    >
      {children}
    </GlassCard>
  );
}

export default Modal;
