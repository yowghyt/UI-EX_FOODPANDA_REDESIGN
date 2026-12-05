// The order math used by every screen: menu tags, cart, checkout, vouchers and
// the delivery recap all call computeOrder so their numbers always agree.
import { SERVICE_FEE, taxFor } from "./budget.ts";
import { checkVoucher, findVoucher, type Voucher } from "./vouchers.ts";

export const PRIORITY_FEE = 20;
export const TIP_OPTIONS = [0, 5, 20, 40] as const;

export type Fulfillment = "delivery" | "pickup";
export type Speed = "standard" | "priority";
export type CartLine = { price: number; qty: number };

export type OrderInput = {
  budget: number | null;
  includeDeliveryFee: boolean;
  lines: CartLine[];
  restaurantDeliveryFee: number;
  fulfillment: Fulfillment;
  speed: Speed;
  tip: number;
  voucherCode: string | null;
  isNewCustomer: boolean;
};

export type OrderTotals = {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  priorityFee: number;
  serviceFee: number;
  tax: number;
  tip: number;
  /** The applied voucher, or null when none is set or it doesn't apply. */
  voucher: { code: string; amount: number } | null;
  /** What the customer pays. */
  total: number;
  /** What counts against the budget (excludes delivery costs when the toggle is off). */
  budgetTotal: number;
  /** Budget minus budgetTotal; negative means over. Null when no budget is set. */
  left: number | null;
};

export function computeOrder(input: OrderInput): OrderTotals {
  const itemCount = input.lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = input.lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const empty = itemCount === 0;
  const delivering = !empty && input.fulfillment === "delivery";
  const deliveryFee = delivering ? input.restaurantDeliveryFee : 0;
  const priorityFee = delivering && input.speed === "priority" ? PRIORITY_FEE : 0;
  // Tips go to the rider, so pick-up orders have none.
  const tip = delivering ? input.tip : 0;

  let voucher: OrderTotals["voucher"] = null;
  let orderDiscount = 0;
  let deliveryDiscount = 0;
  const v = findVoucher(input.voucherCode);
  if (v && !empty) {
    const check = checkVoucher(v, {
      subtotal,
      deliveryFee,
      fulfillment: input.fulfillment,
      isNewCustomer: input.isNewCustomer,
    });
    if (check.status === "ok") {
      orderDiscount = check.discount.order;
      deliveryDiscount = check.discount.delivery;
      voucher = { code: v.code, amount: orderDiscount + deliveryDiscount };
    }
  }

  const deliveryCost = deliveryFee + priorityFee - deliveryDiscount;
  const serviceFee = empty ? 0 : SERVICE_FEE;
  const tax = empty ? 0 : taxFor(Math.max(0, subtotal - orderDiscount));
  const foodCost = subtotal + serviceFee + tax + tip - orderDiscount;
  const total = foodCost + deliveryCost;
  const budgetTotal = foodCost + (input.includeDeliveryFee ? deliveryCost : 0);

  return {
    itemCount,
    subtotal,
    deliveryFee,
    priorityFee,
    serviceFee,
    tax,
    tip,
    voucher,
    total,
    budgetTotal,
    left: input.budget === null ? null : input.budget - budgetTotal,
  };
}

/** Budget left if one more of an item were added; null when no budget is set. */
export function leftAfterAdding(input: OrderInput, price: number): number | null {
  return computeOrder({ ...input, lines: [...input.lines, { price, qty: 1 }] }).left;
}

/** How a voucher would change this order, for the voucher list. */
export function previewVoucher(input: OrderInput, v: Voucher) {
  const base = computeOrder({ ...input, voucherCode: null });
  const check = checkVoucher(v, {
    subtotal: base.subtotal,
    deliveryFee: base.deliveryFee,
    fulfillment: input.fulfillment,
    isNewCustomer: input.isNewCustomer,
  });
  const withVoucher = check.status === "ok" ? computeOrder({ ...input, voucherCode: v.code }) : null;
  return { check, base, withVoucher };
}
