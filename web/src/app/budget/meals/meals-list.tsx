"use client";

import { useState } from "react";
import { FilterChips, filterMeals, useBudgetFilters } from "@/components/budget-filters";
import { MealCard } from "@/components/meal-card";
import { TopBar } from "@/components/top-bar";
import { formatPeso } from "@/lib/budget";
import { useAppState } from "@/lib/store";
import { useBudgetResults } from "@/lib/use-budget-results";
import { NoBudget } from "../no-budget";

const PAGE = 8;

export function MealsList() {
  const { budget, includeDeliveryFee } = useAppState();
  const { results, loading } = useBudgetResults(budget, includeDeliveryFee);
  const filters = useBudgetFilters();
  const [shown, setShown] = useState(PAGE);

  const meals = results ? filterMeals(results.meals, filters.sort, filters.active) : [];
  const more = Math.min(PAGE, meals.length - shown);

  return (
    <>
      <TopBar
        backHref="/budget"
        title="Meals within budget"
        subtitle={
          budget !== null && results
            ? `${meals.length} meals under ${formatPeso(budget)} · ${includeDeliveryFee ? "delivery fee included" : "food + fees"}`
            : undefined
        }
      >
        {budget !== null && (
          <FilterChips
            {...filters}
            budget={budget}
            filters={["freeDelivery", "under30", "rating45", "riceMeals", "burgers", "drinks"]}
            className="px-4 pb-3"
          />
        )}
      </TopBar>

      {budget === null ? (
        <NoBudget />
      ) : (
        <main className={`flex flex-1 flex-col items-center gap-5 px-4 pb-8 pt-5 ${loading ? "opacity-60" : ""}`}>
          {results && meals.length === 0 && <p className="text-[13px] text-muted">No meals match these filters.</p>}
          <div className="grid w-full grid-cols-2 gap-x-[15px] gap-y-5">
            {meals.slice(0, shown).map((m) => (
              <MealCard key={m.id} meal={m} budget={budget} includeDeliveryFee={includeDeliveryFee} variant="grid" />
            ))}
          </div>
          {more > 0 && (
            <button
              type="button"
              onClick={() => setShown((n) => n + PAGE)}
              className="h-11 w-full rounded-[8px] border border-brand text-[14px] font-semibold text-brand"
            >
              Show {more} more {more === 1 ? "meal" : "meals"}
            </button>
          )}
        </main>
      )}
    </>
  );
}
