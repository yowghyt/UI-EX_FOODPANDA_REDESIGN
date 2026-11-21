"use client";

import { formatPeso } from "@/lib/budget";
import { leftAfterAdding, type OrderInput } from "@/lib/order";
import { addToCart, type AppState } from "@/lib/store";
import type { MenuItem, RestaurantWithMenu } from "@/lib/types";
import { Icon } from "./icon";
import { LeftTag } from "./primitives";

/** Menu items not in the cart that still fit the budget, cheapest first. */
export function itemsThatFit(menu: RestaurantWithMenu | null, state: AppState, input: OrderInput, limit: number) {
  if (!menu || input.budget === null) return [];
  const inCart = new Set(state.cart.items.map((i) => i.id));
  return menu.menu
    .filter((m) => !inCart.has(m.id))
    .map((item) => ({ item, left: leftAfterAdding(input, item.price)! }))
    .filter((x) => x.left >= 0)
    .sort((a, b) => a.item.price - b.item.price)
    .slice(0, limit);
}

/** Small card: name, price, "₱53 left" and a round add button. */
export function SuggestionCard({
  restaurant,
  item,
  left,
  className = "",
}: {
  restaurant: RestaurantWithMenu;
  item: MenuItem;
  left: number;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-2 rounded-[10px] border border-line p-[10px] ${className}`}>
      <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <p className="truncate text-[13px] font-semibold">{item.name}</p>
        <div className="flex items-center gap-1">
          <span className="text-[12px] text-muted">{formatPeso(item.price)}</span>
          <LeftTag left={left} size="xs" />
        </div>
      </div>
      <button
        type="button"
        onClick={() => addToCart(restaurant, item)}
        aria-label={`Add ${item.name}`}
        className="grid size-7 shrink-0 place-items-center rounded-full border border-line bg-white shadow-float active:scale-95"
      >
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}
