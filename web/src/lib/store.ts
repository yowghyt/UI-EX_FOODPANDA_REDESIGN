"use client";

// Budget, cart and checkout state, kept in the browser and saved to
// localStorage so it survives reloads. Orders are not sent to a server in this
// prototype; "Place order" saves a snapshot that the delivery screen shows.
import { useSyncExternalStore } from "react";
import { computeOrder, leftAfterAdding, type Fulfillment, type OrderInput, type OrderTotals, type Speed } from "./order";
import type { CartRestaurant, MenuItem } from "./types";

export type CartItem = Pick<MenuItem, "id" | "name" | "price"> & { qty: number };

export type PlacedOrder = {
  id: string;
  placedAt: number;
  restaurant: CartRestaurant;
  items: CartItem[];
  fulfillment: Fulfillment;
  speed: Speed;
  budget: number | null;
  totals: OrderTotals;
};

export type AppState = {
  budget: number | null;
  defaultBudget: number | null;
  includeDeliveryFee: boolean;
  cart: { restaurant: CartRestaurant | null; items: CartItem[] };
  fulfillment: Fulfillment;
  speed: Speed;
  tip: number;
  voucherCode: string | null;
  lastOrder: PlacedOrder | null;
};

/** The sample account has ordered before, so new-customer vouchers don't apply. */
export const IS_NEW_CUSTOMER = false;

const STORAGE_KEY = "budget-finder:v2";

const INITIAL: AppState = {
  budget: null,
  defaultBudget: null,
  includeDeliveryFee: true,
  cart: { restaurant: null, items: [] },
  fulfillment: "delivery",
  speed: "standard",
  tip: 0,
  voucherCode: null,
  lastOrder: null,
};

let state: AppState = INITIAL;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...INITIAL, ...(JSON.parse(raw) as Partial<AppState>) };
  } catch {
    // Storage blocked or corrupt: start fresh.
  }
}

function setState(update: (s: AppState) => AppState) {
  state = update(state);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage blocked: state still works for this session.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  load();
  return state;
}

// The server and the first client render use INITIAL, so hydration matches;
// the saved state then loads right after.
const getServerSnapshot = () => INITIAL;

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const noopSubscribe = () => () => {};

/**
 * False on the server and during hydration, true once saved state is readable.
 * Screens whose empty state would be wrong before then (e.g. "Your cart is
 * empty") render a placeholder until this is true.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/** Order input for the current cart, or for an empty cart at another restaurant. */
export function orderInput(s: AppState, restaurant?: Pick<CartRestaurant, "id" | "deliveryFee">): OrderInput {
  const own = !restaurant || s.cart.restaurant?.id === restaurant.id;
  return {
    budget: s.budget,
    includeDeliveryFee: s.includeDeliveryFee,
    lines: own ? s.cart.items : [],
    restaurantDeliveryFee: own ? (s.cart.restaurant?.deliveryFee ?? 0) : restaurant.deliveryFee,
    fulfillment: s.fulfillment,
    // A different restaurant would start a new order without these.
    speed: own ? s.speed : "standard",
    tip: own ? s.tip : 0,
    voucherCode: own ? s.voucherCode : null,
    isNewCustomer: IS_NEW_CUSTOMER,
  };
}

export function useOrder(): { state: AppState; input: OrderInput; totals: OrderTotals } {
  const s = useAppState();
  const input = orderInput(s);
  return { state: s, input, totals: computeOrder(input) };
}

/** Budget left after adding one of `price` from `restaurant` (its own cart, or a fresh one). */
export function leftAfterAddingFrom(s: AppState, restaurant: Pick<CartRestaurant, "id" | "deliveryFee">, price: number) {
  return leftAfterAdding(orderInput(s, restaurant), price);
}

// --- actions ---

export function setBudget(budget: number | null) {
  setState((s) => ({ ...s, budget }));
}

export function saveBudgetDefault() {
  setState((s) => ({ ...s, defaultBudget: s.budget }));
}

export function setIncludeDeliveryFee(includeDeliveryFee: boolean) {
  setState((s) => ({ ...s, includeDeliveryFee }));
}

/** Adds one of an item. A cart holds one restaurant; adding from another starts a new cart. */
export function addToCart(restaurant: CartRestaurant, item: Pick<MenuItem, "id" | "name" | "price">) {
  setState((s) => {
    const sameRestaurant = s.cart.restaurant?.id === restaurant.id;
    const items = sameRestaurant ? s.cart.items : [];
    const existing = items.find((i) => i.id === item.id);
    const nextItems = existing
      ? items.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i))
      : [...items, { id: item.id, name: item.name, price: item.price, qty: 1 }];
    const { id, name, deliveryFee, etaMin, etaMax } = restaurant;
    return {
      ...s,
      cart: { restaurant: { id, name, deliveryFee, etaMin, etaMax }, items: nextItems },
      // A new restaurant starts a new order.
      ...(sameRestaurant ? {} : { voucherCode: null, tip: 0, speed: "standard" as const }),
    };
  });
}

/** Asks before replacing a cart from another restaurant. Returns false if the user cancels. */
export function confirmAddToCart(restaurant: CartRestaurant, item: Pick<MenuItem, "id" | "name" | "price">): boolean {
  const current = getSnapshot().cart.restaurant;
  if (
    current &&
    current.id !== restaurant.id &&
    !window.confirm(`Start a new cart? Your cart from ${current.name} will be cleared.`)
  ) {
    return false;
  }
  addToCart(restaurant, item);
  return true;
}

export function changeQty(itemId: string, delta: number) {
  setState((s) => {
    const items = s.cart.items
      .map((i) => (i.id === itemId ? { ...i, qty: i.qty + delta } : i))
      .filter((i) => i.qty > 0);
    return { ...s, cart: { restaurant: items.length ? s.cart.restaurant : null, items } };
  });
}

export function setFulfillment(fulfillment: Fulfillment) {
  setState((s) => ({ ...s, fulfillment }));
}

export function setSpeed(speed: Speed) {
  setState((s) => ({ ...s, speed }));
}

export function setTip(tip: number) {
  setState((s) => ({ ...s, tip }));
}

export function setVoucher(voucherCode: string | null) {
  setState((s) => ({ ...s, voucherCode }));
}

/** Saves the order for the delivery screen and clears the cart. Returns the order id. */
export function placeOrder(): string | null {
  const s = getSnapshot();
  if (!s.cart.restaurant || s.cart.items.length === 0) return null;
  const id = `FP-${Math.floor(1000 + Math.random() * 9000)}-LUC`;
  const order: PlacedOrder = {
    id,
    placedAt: Date.now(),
    restaurant: s.cart.restaurant,
    items: s.cart.items,
    fulfillment: s.fulfillment,
    speed: s.speed,
    budget: s.budget,
    totals: computeOrder(orderInput(s)),
  };
  setState((st) => ({
    ...st,
    lastOrder: order,
    cart: { restaurant: null, items: [] },
    voucherCode: null,
    tip: 0,
    speed: "standard",
  }));
  return id;
}
