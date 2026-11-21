// Small budget helpers shared by the server (queries) and client (screens).
// No imports, so it also runs under `node --test`.

export const QUICK_PICKS = [100, 150, 250, 350, 500] as const;
export const MAX_BUDGET = 100_000;

/** What a single meal costs against the budget, counting delivery if enabled. */
export function mealCost(price: number, deliveryFee: number, includeDeliveryFee: boolean): number {
  return price + (includeDeliveryFee ? deliveryFee : 0);
}

/** Parses a user-typed amount; returns null for empty or invalid input. */
export function parseBudget(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const n = Number.parseInt(digits, 10);
  if (!Number.isSafeInteger(n) || n <= 0) return null;
  return Math.min(n, MAX_BUDGET);
}

/** "₱1,250". Always positive; callers add "−", "left" or "over". */
export function formatPeso(amount: number): string {
  return `₱${Math.abs(amount).toLocaleString("en-PH")}`;
}

/** "₱19 delivery" or "Free delivery". */
export function deliveryLabel(fee: number, short = false): string {
  if (fee === 0) return short ? "Free" : "Free delivery";
  return short ? formatPeso(fee) : `${formatPeso(fee)} delivery`;
}

export function etaLabel(min: number, max: number): string {
  return `${min}–${max} min`;
}
