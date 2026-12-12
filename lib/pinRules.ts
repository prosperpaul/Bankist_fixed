/**
 * Why a new 4-digit passcode is too easy to guess, or null if it's fine.
 * Used by the browser (instant feedback) and the server (the real check).
 */
export function weakPinReason(pin: string): string | null {
  if (/^(\d)\1{3}$/.test(pin)) return 'Avoid repeating the same digit';
  const digits = pin.split('').map(Number);
  const steps = digits.slice(1).map((d, i) => d - digits[i]);
  if (steps.every(s => s === 1) || steps.every(s => s === -1)) return 'Avoid digits in a row, like 1234';
  return null;
}
