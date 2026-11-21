"use client";

import Link from "next/link";
import { formatPeso } from "@/lib/budget";
import { useOrder } from "@/lib/store";
import { MeterBar } from "./primitives";

/** Sticky bottom bar with the budget meter and View cart. Hidden when the cart is empty. */
export function CartBar() {
  const { state, totals } = useOrder();
  if (totals.itemCount === 0) return null;
  const { budget } = state;

  return (
    <div className="sticky bottom-0 z-20 mt-auto flex w-full flex-col gap-[10px] bg-white px-4 pb-5 pt-[14px] shadow-bar-up">
      {budget !== null && totals.left !== null && (
        <div className="flex flex-col gap-[6px]">
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-muted">
              {formatPeso(totals.budgetTotal)} of {formatPeso(budget)} budget used
            </span>
            <span className={`font-semibold ${totals.left < 0 ? "text-ink" : "text-brand"}`}>
              {formatPeso(totals.left)} {totals.left < 0 ? "over" : "left"}
            </span>
          </div>
          <MeterBar used={totals.budgetTotal} budget={budget} height={6} />
        </div>
      )}
      <Link
        href="/cart"
        className="flex h-12 items-center justify-between rounded-[8px] bg-brand pl-[14px] pr-4 text-[15px] font-semibold text-white hover:bg-brand-dark"
      >
        <span className="grid size-6 place-items-center rounded-full border-[1.5px] border-white text-[12px]">
          {totals.itemCount}
        </span>
        <span>View cart</span>
        <span>{formatPeso(totals.total)}</span>
      </Link>
    </div>
  );
}
