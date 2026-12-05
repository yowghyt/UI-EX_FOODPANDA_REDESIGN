"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { OverBudgetPrompt } from "@/components/over-budget-prompt";
import { formatPeso, mealCost } from "@/lib/budget";
import { changeQty, confirmAddToCart, leftAfterAddingFrom, setBudget, useAppState } from "@/lib/store";
import type { MealMatch } from "@/lib/types";
import { Icon } from "./icon";
import { LeftTag } from "./primitives";
import { DeliveryLine, Rating } from "./restaurant-meta";

/**
 * A meal that fits the budget. "carousel" is the 144px card on Budget Finder;
 * "grid" is the See-all card with an add button and delivery line.
 */
export function MealCard({
  meal: m,
  budget,
  includeDeliveryFee,
  variant,
}: {
  meal: MealMatch;
  budget: number;
  includeDeliveryFee: boolean;
  variant: "carousel" | "grid";
}) {
  const grid = variant === "grid";
  const state = useAppState();
  const [pending, setPending] = useState<number | null>(null);
  const restaurant = { id: m.restaurantId, name: m.restaurantName, deliveryFee: m.deliveryFee, etaMin: m.etaMin, etaMax: m.etaMax };
  const currentLeft = leftAfterAddingFrom(state, restaurant, m.price);
  const left = currentLeft ?? budget - mealCost(m.price, m.deliveryFee, includeDeliveryFee);
  const cannotFit = currentLeft !== null && currentLeft < 0;

  function add() {
    const remaining = leftAfterAddingFrom(state, restaurant, m.price);
    if (remaining !== null && remaining < 0) {
      setPending(Math.abs(remaining));
      return;
    }
    confirmAddToCart(restaurant, m);
  }

  function raiseBudget() {
    if (pending === null || state.budget === null) return;
    setBudget(state.budget + pending);
    confirmAddToCart(restaurant, m);
    setPending(null);
  }

  function swapItem() {
    const last = state.cart.items[state.cart.items.length - 1];
    if (last) changeQty(last.id, -1);
    confirmAddToCart(restaurant, m);
    setPending(null);
  }

  return (
    <div className={`relative flex flex-col gap-2 ${grid ? "w-full" : "w-36 shrink-0"} ${cannotFit ? "opacity-50" : ""}`}>
      <Link href={`/restaurants/${m.restaurantId}`} className="flex flex-col gap-2">
        <div className="relative h-28 w-full overflow-hidden rounded-[12px]">
          <Image src={m.displayImage} alt="" fill sizes={grid ? "(max-width: 448px) 50vw, 210px" : "144px"} className="object-cover" />
          {m.deliveryFee === 0 && (
            <span className="absolute left-2 top-2 rounded-[6px] bg-white px-[6px] py-[3px] font-alt text-[10px] font-semibold text-brand">
              Free delivery
            </span>
          )}
        </div>
        <div className="flex flex-col gap-[2px]">
          <p className={`truncate font-bold ${grid ? "text-[13px]" : "text-[12px]"}`}>{m.name}</p>
          <p className="truncate font-alt text-[11px] text-muted">{m.brand}</p>
          <Rating rating={m.rating} count={m.ratingCount} countSize={11} />
          <div className="flex items-center gap-[6px] pt-1">
            <span className="text-[14px] font-semibold">{formatPeso(m.price)}</span>
            <LeftTag left={left} />
          </div>
          {grid && (
            <div className="pt-[2px]">
              <DeliveryLine fee={m.deliveryFee} etaMin={m.etaMin} etaMax={m.etaMax} short iconSize={14} textSize={11} />
            </div>
          )}
        </div>
      </Link>
      {grid && (
        <button
          type="button"
          onClick={add}
          aria-label={`Add ${m.name} to cart`}
          className="absolute right-2 top-[74px] grid size-[30px] place-items-center rounded-full bg-white shadow-float active:scale-95"
        >
          <Icon name="plus" size={14} />
        </button>
      )}
      {pending !== null && (
        <OverBudgetPrompt
          over={pending}
          onRaise={raiseBudget}
          onSwap={swapItem}
          onCancel={() => setPending(null)}
        />
      )}
    </div>
  );
}
