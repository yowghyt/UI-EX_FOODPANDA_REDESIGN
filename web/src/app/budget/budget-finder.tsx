"use client";

import Link from "next/link";
import { FilterChips, filterMeals, filterRestaurants, sortDescription, useBudgetFilters } from "@/components/budget-filters";
import { FeeBreakdown } from "@/components/fee-breakdown";
import { Icon } from "@/components/icon";
import { MealCard } from "@/components/meal-card";
import { RestaurantCardLarge } from "@/components/restaurant-cards";
import { Switch } from "@/components/switch";
import { BUDGET_PRESETS, formatPeso, parseBudget, QUICK_PICKS } from "@/lib/budget";
import { computeOrder } from "@/lib/order";
import { saveBudgetDefault, setBudget, setIncludeDeliveryFee, useAppState } from "@/lib/store";
import { useBudgetResults } from "@/lib/use-budget-results";

const CAROUSEL_MEALS = 6;
const PREVIEW_RESTAURANTS = 2;

export function BudgetFinder() {
  const { budget, defaultBudget, includeDeliveryFee } = useAppState();
  const { results, loading, error } = useBudgetResults(budget, includeDeliveryFee);
  const filters = useBudgetFilters();

  const meals = results ? filterMeals(results.meals, filters.sort, filters.active) : [];
  const restaurants = results ? filterRestaurants(results.restaurants, filters.sort, filters.active) : [];
  const example = meals[0];
  const exampleTotals = example
    ? computeOrder({
        budget,
        includeDeliveryFee,
        lines: [{ price: example.price, qty: 1 }],
        restaurantDeliveryFee: example.deliveryFee,
        fulfillment: "delivery",
        speed: "standard",
        tip: 0,
        voucherCode: null,
        isNewCustomer: false,
      })
    : null;

  return (
    <main className="flex flex-1 flex-col gap-7 px-4 pb-8 pt-5">
      <section className="flex flex-col gap-[18px] rounded-[16px] bg-brand-soft px-4 py-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-[20px] font-semibold">What&apos;s your budget?</h2>
          <p className="font-alt text-[12px] leading-[18px] text-muted">
            Type an amount and we&apos;ll only show meals and restaurants you can afford.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label className="flex h-[60px] items-center justify-between rounded-[12px] border-2 border-line bg-white pl-4 pr-[14px] focus-within:border-brand">
            <span className="flex min-w-0 flex-1 items-center gap-1 text-[26px] font-semibold">
              <span aria-hidden>₱</span>
              <input
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={budget ?? ""}
                onChange={(e) => setBudget(parseBudget(e.target.value))}
                className="w-full min-w-0 bg-transparent caret-brand outline-none placeholder:text-disabled"
                aria-label="Budget in pesos"
              />
            </span>
            <span className="flex shrink-0 items-center gap-[10px]">
              <span className="font-alt text-[12px] text-disabled">per order</span>
              {budget !== null && (
                <button type="button" onClick={() => setBudget(null)} aria-label="Clear budget">
                  <Icon name="clear" size={20} />
                </button>
              )}
            </span>
          </label>
          <p className="flex items-center gap-[6px] pl-1 font-alt text-[12px] font-semibold text-brand">
            <Icon name="live-dot" size={6} />
            Results update as you type
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="font-alt text-[12px] font-semibold text-muted">Quick picks</p>
          <div className="flex gap-2">
            {QUICK_PICKS.map((amount) => {
              const selected = budget === amount;
              return (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setBudget(amount)}
                  aria-pressed={selected}
                  className={`min-w-0 flex-1 rounded-full px-1 py-2 text-[13px] ${
                    selected ? "bg-brand font-semibold text-white" : "border border-line bg-white font-medium"
                  }`}
                >
                  {formatPeso(amount)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="font-alt text-[12px] font-semibold text-muted">Budget presets</p>
            {defaultBudget !== null && (
              <button type="button" onClick={() => setBudget(defaultBudget)} className="font-alt text-[12px] font-semibold text-brand">
                Use saved {formatPeso(defaultBudget)}
              </button>
            )}
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {BUDGET_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => setBudget(preset.amount)}
                className={`shrink-0 rounded-full border px-3 py-2 text-[12px] ${budget === preset.amount ? "border-brand bg-brand-soft font-semibold text-brand" : "border-line bg-white"}`}
              >
                {preset.name} · {formatPeso(preset.amount)}
              </button>
            ))}
          </div>
          {budget !== null && (
            <button type="button" onClick={saveBudgetDefault} className="self-start font-alt text-[12px] font-semibold text-brand">
              {defaultBudget === budget ? "Saved as default" : "Save this budget as default"}
            </button>
          )}
        </div>

        <div className="h-px w-full bg-brand-line" />

        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-medium">Include delivery fee</p>
            <p className="font-alt text-[12px] text-muted">Your budget covers food, service fee, tax + delivery</p>
          </div>
          <Switch checked={includeDeliveryFee} onChange={setIncludeDeliveryFee} label="Include delivery fee" />
        </div>
      </section>

      {budget === null ? (
        <p className="text-center text-[13px] text-muted">Type an amount or pick one above to see what fits.</p>
      ) : error ? (
        <p className="text-center text-[13px] text-brand">{error}</p>
      ) : (
        <div className={`flex flex-col gap-7 transition-opacity ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
          <section className="flex flex-col gap-[6px]">
            <h2 className="text-[22px] font-semibold">
              {results ? `${meals.length} meals · ${restaurants.length} restaurants under ` : "Finding options under "}
              <span className="text-brand">{formatPeso(budget)}</span>
            </h2>
            <p className="font-alt text-[12px] text-muted">
              {includeDeliveryFee ? "Delivery fee included" : "Food + fees, delivery not included"} ·{" "}
              {sortDescription(filters.sort)}
            </p>
            <FilterChips {...filters} filters={["freeDelivery", "under30", "rating45", "riceMeals", "burgers", "drinks"]} className="-mx-4 px-4 pt-[6px]" />
          </section>

          {results && meals.length === 0 && (
            <p className="text-center text-[13px] text-muted">
              Nothing fits {formatPeso(budget)}
              {filters.active.size > 0 ? " with these filters" : ""}. Try a higher amount
              {includeDeliveryFee && " or turn off the delivery fee"}.
            </p>
          )}

          {example && exampleTotals && (
            <section className="flex flex-col gap-3 rounded-[12px] border border-line bg-white p-3">
              <div>
                <h2 className="text-[16px] font-semibold">How your budget is counted</h2>
                <p className="text-[12px] text-muted">Example: {example.name}. Fees are shown before you order.</p>
              </div>
              <FeeBreakdown totals={exampleTotals} fulfillment="delivery" includeDeliveryFee={includeDeliveryFee} budget={budget} />
            </section>
          )}

          {meals.length > 0 && (
            <section className="flex flex-col gap-3">
              <SectionHeader title="Suggested for your budget" href="/budget/meals" count={Math.min(4, meals.length)} />
              <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4">
                {varied(meals.filter((m) => m.popular), 4).length > 0
                  ? varied(meals.filter((m) => m.popular), 4).map((m) => (
                      <MealCard key={m.id} meal={m} budget={budget} includeDeliveryFee={includeDeliveryFee} variant="carousel" />
                    ))
                  : varied(meals, 4).map((m) => (
                      <MealCard key={m.id} meal={m} budget={budget} includeDeliveryFee={includeDeliveryFee} variant="carousel" />
                    ))}
              </div>
            </section>
          )}

          {meals.length > 0 && (
            <section className="flex flex-col gap-3">
              <SectionHeader title="Meals within budget" href="/budget/meals" count={meals.length} />
              <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4">
                {varied(meals, CAROUSEL_MEALS).map((m) => (
                  <MealCard key={m.id} meal={m} budget={budget} includeDeliveryFee={includeDeliveryFee} variant="carousel" />
                ))}
              </div>
            </section>
          )}

          {restaurants.length > 0 && (
            <section className="flex flex-col gap-3">
              <SectionHeader title="Restaurants within budget" href="/budget/restaurants" count={restaurants.length} />
              <div className="flex flex-col gap-4">
                {restaurants.slice(0, PREVIEW_RESTAURANTS).map((r) => (
                  <RestaurantCardLarge key={r.id} restaurant={r} budget={budget} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}

/** Cheapest meal from each restaurant first, so the carousel shows variety; then the rest in order. */
function varied<T extends { id: string; restaurantId: string }>(meals: T[], limit: number): T[] {
  const seen = new Set<string>();
  const firsts = meals.filter((m) => !seen.has(m.restaurantId) && seen.add(m.restaurantId));
  const picked = new Set(firsts.map((m) => m.id));
  return [...firsts, ...meals.filter((m) => !picked.has(m.id))].slice(0, limit);
}

function SectionHeader({ title, href, count }: { title: string; href: string; count: number }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-[18px] font-semibold">{title}</h2>
      <Link href={href} className="font-alt text-[12px] font-semibold text-brand">
        See all ({count})
      </Link>
    </div>
  );
}
