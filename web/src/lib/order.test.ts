// Numbers come from the Figma prototype: ₱250 budget, delivery fee included,
// 1 Pancit Canton Solo (₱109) from Chowking (₱19 delivery).
import { test } from "node:test";
import assert from "node:assert/strict";
import { computeOrder, leftAfterAdding, previewVoucher, type OrderInput } from "./order.ts";
import { findVoucher } from "./vouchers.ts";

const base: OrderInput = {
  budget: 250,
  includeDeliveryFee: true,
  lines: [{ price: 109, qty: 1 }],
  restaurantDeliveryFee: 19,
  fulfillment: "delivery",
  speed: "standard",
  tip: 0,
  voucherCode: null,
  isNewCustomer: false,
};

test("cart: ₱128 used, ₱122 left", () => {
  const t = computeOrder(base);
  assert.equal(t.total, 128);
  assert.equal(t.left, 122);
});

test("menu tags: what's left after adding each item", () => {
  assert.equal(leftAfterAdding(base, 69), 53); // Siopao Asado
  assert.equal(leftAfterAdding(base, 89), 33); // Halo-Halo
  assert.equal(leftAfterAdding(base, 109), 13); // another Pancit Canton
  assert.equal(leftAfterAdding(base, 119), 3); // Chao Fan & 2-pc Siomai
  assert.equal(leftAfterAdding(base, 159), -37); // Fried Chicken w/ Chao Fan
  assert.equal(leftAfterAdding(base, 199), -77); // Sweet & Sour Pork Lauriat
});

test("an empty cart brings the delivery fee in with the first item", () => {
  const empty = { ...base, lines: [] };
  assert.equal(computeOrder(empty).total, 0);
  assert.equal(leftAfterAdding(empty, 109), 122);
});

test("PASKONA: ₱78 total, ₱172 left", () => {
  const t = computeOrder({ ...base, voucherCode: "PASKONA" });
  assert.deepEqual(t.voucher, { code: "PASKONA", amount: 50 });
  assert.equal(t.total, 78);
  assert.equal(t.left, 172);
});

test("FREEDEL needs ₱90 more", () => {
  const { check } = previewVoucher(base, findVoucher("FREEDEL")!);
  assert.deepEqual(check, { status: "min-order", shortBy: 90 });
  // and is ignored if applied anyway
  assert.equal(computeOrder({ ...base, voucherCode: "FREEDEL" }).voucher, null);
});

test("NEWPANDA is for new customers; WELCOMEPU is pick-up only", () => {
  assert.equal(previewVoucher(base, findVoucher("NEWPANDA")!).check.status, "ineligible");
  assert.equal(previewVoucher(base, findVoucher("WELCOMEPU")!).check.status, "ineligible");
  const pickup = previewVoucher({ ...base, fulfillment: "pickup" }, findVoucher("WELCOMEPU")!);
  assert.equal(pickup.withVoucher?.total, 87); // 109 - 22 (20%)
});

test("pick-up saves the delivery fee; priority and tips count toward the budget", () => {
  assert.equal(computeOrder({ ...base, fulfillment: "pickup" }).left, 141);
  assert.equal(computeOrder({ ...base, speed: "priority" }).left, 102);
  assert.equal(computeOrder({ ...base, tip: 20 }).left, 102);
});

test("with the delivery toggle off, only food counts", () => {
  const t = computeOrder({ ...base, includeDeliveryFee: false });
  assert.equal(t.total, 128);
  assert.equal(t.budgetTotal, 109);
  assert.equal(t.left, 141);
});
