// Sample vouchers from the prototype and the rules for when they apply.

export type Voucher = {
  code: string;
  /** Ticket stub, e.g. "₱50" over "OFF". */
  stub: [string, string];
  title: string;
  terms: string;
  kind: "fixed" | "percent" | "free-delivery";
  /** Pesos for "fixed", percent for "percent". */
  amount: number;
  maxDiscount?: number;
  minOrder?: number;
  newCustomersOnly?: boolean;
  pickupOnly?: boolean;
};

export const VOUCHERS: Voucher[] = [
  { code: "PASKONA", stub: ["₱50", "OFF"], title: "₱50 off your order", terms: "Min. order ₱99 · Valid until Dec 25", kind: "fixed", amount: 50, minOrder: 99 },
  { code: "FREEDEL", stub: ["FREE", "DELIVERY"], title: "Free delivery on this restaurant", terms: "Min. order ₱199", kind: "free-delivery", amount: 0, minOrder: 199 },
  { code: "NEWPANDA", stub: ["50%", "OFF"], title: "50% off your first order, up to ₱75", terms: "New customers only", kind: "percent", amount: 50, maxDiscount: 75, newCustomersOnly: true },
  { code: "WELCOMEPU", stub: ["20%", "OFF"], title: "20% off your first pick-up order", terms: "Pick-up orders only", kind: "percent", amount: 20, pickupOnly: true },
];

export function findVoucher(code: string | null | undefined): Voucher | undefined {
  if (!code) return undefined;
  const wanted = code.trim().toUpperCase();
  return VOUCHERS.find((v) => v.code === wanted);
}

export type VoucherContext = {
  subtotal: number;
  /** Delivery fee for this order (0 for pick-up). */
  deliveryFee: number;
  fulfillment: "delivery" | "pickup";
  isNewCustomer: boolean;
};

export type Discount = { order: number; delivery: number };

export type VoucherCheck =
  | { status: "ok"; discount: Discount }
  | { status: "min-order"; shortBy: number }
  | { status: "ineligible"; reason: string };

export function checkVoucher(v: Voucher, ctx: VoucherContext): VoucherCheck {
  if (v.newCustomersOnly && !ctx.isNewCustomer) return { status: "ineligible", reason: "Not available on your account" };
  if (v.pickupOnly && ctx.fulfillment !== "pickup") return { status: "ineligible", reason: "Switch to Pick-up in your cart to use" };
  if (v.kind === "free-delivery" && ctx.fulfillment === "pickup") return { status: "ineligible", reason: "Delivery orders only" };
  if (v.minOrder && ctx.subtotal < v.minOrder) return { status: "min-order", shortBy: v.minOrder - ctx.subtotal };

  switch (v.kind) {
    case "fixed":
      return { status: "ok", discount: { order: Math.min(v.amount, ctx.subtotal), delivery: 0 } };
    case "percent": {
      const pct = Math.round((ctx.subtotal * v.amount) / 100);
      return { status: "ok", discount: { order: Math.min(pct, v.maxDiscount ?? pct), delivery: 0 } };
    }
    case "free-delivery":
      return { status: "ok", discount: { order: 0, delivery: ctx.deliveryFee } };
  }
}
