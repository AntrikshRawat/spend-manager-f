const DISALLOWED_NUMBER_KEYS = new Set(["-", "+", ".", ",", "e", "E"]);

/**
 * Prevents typing negative signs, decimal points, or exponent characters in whole-number inputs.
 */
export function blockNonWholeNumberKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (DISALLOWED_NUMBER_KEYS.has(e.key)) {
    e.preventDefault();
  }
}

/**
 * Blocks pasting values that are not non-negative whole numbers.
 */
export function blockNonWholeNumberPaste(e) {
  const pasted = e.clipboardData?.getData("text") ?? "";
  if (!/^\d+$/.test(pasted.trim())) {
    e.preventDefault();
  }
}

/**
 * Normalizes a numeric input string to a non-negative whole-number string (or empty string).
 */
export function sanitizeWholeNumber(value) {
  const str = String(value ?? "");
  if (str === "") return "";
  if (/^\d+$/.test(str)) return str;
  if (/^-?\d+(\.\d+)?$/.test(str)) {
    const num = Math.trunc(Math.abs(Number(str)));
    return Number.isFinite(num) ? String(num) : "";
  }
  return str.replace(/\D/g, "");
}
