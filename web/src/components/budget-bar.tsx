import { formatPeso } from "@/lib/budget";
import type { OrderTotals } from "@/lib/order";
import { MeterBar } from "./primitives";

export function BudgetBar({ budget, totals }: { budget: number; totals: OrderTotals }) {
  const over = totals.left !== null && totals.left < 0;

  return (
    <div className="flex flex-col gap-2 rounded-[12px] bg-brand-soft px-3 pb-[14px] pt-3">
      <div className="flex items-center justify-between text-[12px]">
        <span className="font-semibold">Total {formatPeso(totals.budgetTotal)}</span>
        <span className="font-semibold">Budget {formatPeso(budget)}</span>
        <span className={over ? "font-semibold text-ink" : "font-semibold text-brand"}>
          {formatPeso(totals.left ?? 0)} {over ? "over" : "left"}
        </span>
      </div>
      <MeterBar used={totals.budgetTotal} budget={budget} height={8} track="bg-brand-line" />
    </div>
  );
}
