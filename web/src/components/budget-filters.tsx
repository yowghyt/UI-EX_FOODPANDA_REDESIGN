"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPeso } from "@/lib/budget";
import type { MealMatch, RestaurantMatch } from "@/lib/types";
import { Icon } from "./icon";

export type SortKey = "price" | "rating" | "fastest";
export type FilterKey = "freeDelivery" | "under30" | "rating45" | "fastFood" | "riceMeals" | "burgers" | "drinks";

const SORT_LABELS: Record<SortKey, string> = {
  price: "Lowest price",
  rating: "Top rated",
  fastest: "Fastest delivery",
};

const FILTER_LABELS: Record<FilterKey, string> = {
  freeDelivery: "Free delivery",
  under30: "Under 30 min",
  rating45: "Rating 4.5+",
  fastFood: "Fast food",
  riceMeals: "Rice meals",
  burgers: "Burgers",
  drinks: "Drinks",
};

export function useBudgetFilters() {
  const [sort, setSort] = useState<SortKey>("price");
  const [active, setActive] = useState<Set<FilterKey>>(new Set());
  const toggle = (key: FilterKey) =>
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const clear = () => setActive(new Set());
  return { sort, setSort, active, toggle, clear };
}

type Filterable = Pick<MealMatch, "deliveryFee" | "etaMax" | "rating"> & { cuisine: string; category?: string };

function passes(x: Filterable, active: Set<FilterKey>) {
  const text = `${x.category ?? ""} ${x.cuisine}`.toLowerCase();
  if (active.has("freeDelivery") && x.deliveryFee !== 0) return false;
  if (active.has("under30") && x.etaMax > 30) return false;
  if (active.has("rating45") && x.rating < 4.5) return false;
  if (active.has("fastFood") && x.cuisine !== "Fast Food") return false;
  if (active.has("riceMeals") && !/(rice|silog|noodle)/.test(text)) return false;
  if (active.has("burgers") && !/burger/.test(text)) return false;
  if (active.has("drinks") && !/drink|tea|beverage/.test(text)) return false;
  return true;
}

export function filterMeals(meals: MealMatch[], sort: SortKey, active: Set<FilterKey>): MealMatch[] {
  const out = meals.filter((m) => passes(m, active));
  if (sort === "rating") out.sort((a, b) => b.rating - a.rating || a.price - b.price);
  if (sort === "fastest") out.sort((a, b) => a.etaMax - b.etaMax || a.price - b.price);
  return out; // already sorted by price from the API
}

export function filterRestaurants(list: RestaurantMatch[], sort: SortKey, active: Set<FilterKey>): RestaurantMatch[] {
  const out = list.filter((r) => passes({ ...r, cuisine: r.cuisines[0] }, active));
  if (sort === "rating") out.sort((a, b) => b.rating - a.rating || a.minPrice - b.minPrice);
  if (sort === "fastest") out.sort((a, b) => a.etaMax - b.etaMax || a.minPrice - b.minPrice);
  return out;
}

export function sortDescription(sort: SortKey) {
  return { price: "sorted by lowest price", rating: "sorted by rating", fastest: "sorted by delivery time" }[sort];
}

/** Sort dropdown + filter chips; optionally starts with the "₱250 budget" pill. */
export function FilterChips({
  sort,
  setSort,
  active,
  toggle,
  clear,
  filters,
  budget,
  className = "",
}: ReturnType<typeof useBudgetFilters> & {
  filters: FilterKey[];
  budget?: number;
  className?: string;
}) {
  const chip = "flex shrink-0 items-center rounded-full border py-2 text-[13px] font-medium";
  return (
    <>
      <div className={`no-scrollbar flex gap-2 overflow-x-auto ${className}`}>
      {budget !== undefined && (
        <Link
          href="/budget"
          className="flex shrink-0 items-center gap-[6px] rounded-full border border-brand bg-brand-soft px-3 py-2 text-[13px] font-semibold text-brand"
        >
          {formatPeso(budget)} budget
          <Icon name="edit" size={14} />
        </Link>
      )}
      <label className={`${chip} relative gap-1 border-ink bg-white pl-3 pr-2`}>
        <span>{SORT_LABELS[sort]}</span>
        <Icon name="chevron-down-dark" size={16} />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="absolute inset-0 cursor-pointer opacity-0"
          aria-label="Sort by"
        >
          {Object.entries(SORT_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {filters.map((key) => {
        const on = active.has(key);
        return (
          <button
            key={key}
            type="button"
            aria-pressed={on}
            onClick={() => toggle(key)}
            className={`${chip} px-3 ${on ? "border-ink bg-ink text-white" : "border-line bg-white"}`}
          >
            {FILTER_LABELS[key]}
          </button>
        );
      })}
      {active.size > 0 && (
        <button type="button" onClick={clear} className="shrink-0 px-1 text-[12px] font-semibold text-brand">
          Clear filters
        </button>
      )}
    </div>
    {active.size > 0 && (
      <p className="flex items-center gap-1 px-1 pt-2 text-[12px] text-muted">
        <span className="font-semibold text-ink">Applied:</span> {[...active].map((key) => FILTER_LABELS[key]).join(" · ")}
      </p>
    )}
    </>
  );
}
