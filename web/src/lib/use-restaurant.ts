"use client";

import { useEffect, useState } from "react";
import type { RestaurantWithMenu } from "./types";

/** Loads a restaurant's menu on the client (the cart's restaurant is only known in the browser). */
export function useRestaurant(id: string | null | undefined): RestaurantWithMenu | null {
  const [data, setData] = useState<RestaurantWithMenu | null>(null);

  useEffect(() => {
    if (!id) return;
    const ctrl = new AbortController();
    fetch(`/api/restaurants/${encodeURIComponent(id)}`, { signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((r: RestaurantWithMenu | null) => setData(r))
      .catch(() => {});
    return () => ctrl.abort();
  }, [id]);

  return data && data.id === id ? data : null;
}
