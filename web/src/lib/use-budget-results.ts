"use client";

import { useEffect, useState } from "react";
import type { BudgetResults } from "./types";

type Fetched = { key: string; data?: BudgetResults; error?: string };

/** Loads /api/budget for the current budget, debounced so results update as you type. */
export function useBudgetResults(budget: number | null, includeDeliveryFee: boolean) {
  const [fetched, setFetched] = useState<Fetched | null>(null);
  const key = budget === null ? null : `${budget}:${includeDeliveryFee ? 1 : 0}`;

  useEffect(() => {
    if (budget === null || key === null) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/budget?amount=${budget}&includeFee=${includeDeliveryFee ? 1 : 0}`, { signal: ctrl.signal })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
        .then((data: BudgetResults) => setFetched({ key, data }))
        .catch(() => {
          if (!ctrl.signal.aborted) setFetched({ key, error: "Couldn't load results. Try again." });
        });
    }, 250);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [key, budget, includeDeliveryFee]);

  const current = key !== null && fetched?.key === key ? fetched : null;
  return {
    // Keep showing the previous results while new ones load.
    results: key !== null ? fetched?.data : undefined,
    loading: key !== null && !current,
    error: current?.error,
  };
}
