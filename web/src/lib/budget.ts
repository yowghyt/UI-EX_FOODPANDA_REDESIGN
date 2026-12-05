// Small budget helpers shared by the server (queries) and client (screens).
// No imports, so it also runs under `node --test`.

export const QUICK_PICKS = [100, 150, 250, 350, 500] as const;
export const MAX_BUDGET = 100_000;
export const SERVICE_FEE = 5;
export const TAX_RATE = 0.12;

export const BUDGET_PRESETS = [
  { name: "Student", amount: 150 },
  { name: "Sharing", amount: 500 },
  { name: "Party", amount: 1_000 },
  { name: "Lunch", amount: 250 },
  { name: "Dinner", amount: 350 },
] as const;

export function taxFor(subtotal: number): number {
  return Math.round(subtotal * TAX_RATE);
}

/** What a single meal costs against the budget, including transparent fees. */
export function mealCost(price: number, deliveryFee: number, includeDeliveryFee: boolean): number {
  return price + SERVICE_FEE + taxFor(price) + (includeDeliveryFee ? deliveryFee : 0);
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
