import { test } from "node:test";
import assert from "node:assert/strict";
import { deliveryLabel, mealCost, parseBudget } from "./budget.ts";

test("mealCost counts delivery only when enabled", () => {
  assert.equal(mealCost(109, 19, true), 146);
  assert.equal(mealCost(109, 19, false), 127);
});

test("parseBudget accepts typed amounts and rejects junk", () => {
  assert.equal(parseBudget("250"), 250);
  assert.equal(parseBudget("₱1,000"), 1000);
  assert.equal(parseBudget(""), null);
  assert.equal(parseBudget("0"), null);
  assert.equal(parseBudget("abc"), null);
  assert.equal(parseBudget("99999999"), 100_000);
});

test("deliveryLabel shows Free for zero fees", () => {
  assert.equal(deliveryLabel(0), "Free delivery");
  assert.equal(deliveryLabel(19), "₱19 delivery");
  assert.equal(deliveryLabel(19, true), "₱19");
});
