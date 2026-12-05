"use client";

import { FilterChips, filterRestaurants, useBudgetFilters } from "@/components/budget-filters";
import { RestaurantRow } from "@/components/restaurant-cards";
import { TopBar } from "@/components/top-bar";
import { formatPeso } from "@/lib/budget";
import { useAppState } from "@/lib/store";
import { useBudgetResults } from "@/lib/use-budget-results";
import { NoBudget } from "../no-budget";

export function RestaurantsList() {
  const { budget, includeDeliveryFee } = useAppState();
  const { results, loading } = useBudgetResults(budget, includeDeliveryFee);
  const filters = useBudgetFilters();
  const restaurants = results ? filterRestaurants(results.restaurants, filters.sort, filters.active) : [];

  return (
    <>
      <TopBar
        backHref="/budget"
        title="Restaurants within budget"
        subtitle={
          budget !== null && results ? `${restaurants.length} restaurants with meals under ${formatPeso(budget)}` : undefined
        }
      >
        {budget !== null && (
          <FilterChips
            {...filters}
            budget={budget}
            filters={["freeDelivery", "under30", "rating45", "fastFood", "riceMeals", "burgers", "drinks"]}
            className="px-4 pb-3"
          />
        )}
      </TopBar>

      {budget === null ? (
        <NoBudget />
      ) : (
        <main className={`flex flex-1 flex-col items-center gap-3 px-4 pb-7 pt-5 ${loading ? "opacity-60" : ""}`}>
          {restaurants.map((r) => (
            <RestaurantRow key={r.id} restaurant={r} budget={budget} />
          ))}
          {results && (
            <p className="text-[12px] text-disabled">
              {restaurants.length === 0
                ? "No restaurants match these filters."
                : `That's all ${restaurants.length} ${restaurants.length === 1 ? "restaurant" : "restaurants"} within ${formatPeso(budget)}`}
            </p>
          )}
        </main>
      )}
    </>
  );
}
