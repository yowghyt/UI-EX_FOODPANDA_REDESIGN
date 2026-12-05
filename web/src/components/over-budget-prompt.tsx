import { formatPeso } from "@/lib/budget";

export function OverBudgetPrompt({
  over,
  onRaise,
  onSwap,
  onCancel,
}: {
  over: number;
  onRaise: () => void;
  onSwap: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-x-4 bottom-4 z-30 rounded-[14px] border border-line bg-white p-4 shadow-bar-up" role="dialog" aria-modal="true" aria-labelledby="over-budget-title">
      <h2 id="over-budget-title" className="text-[16px] font-semibold">That puts you over budget</h2>
      <p className="mt-1 text-[13px] text-muted">This item would put your order {formatPeso(over)} over. Choose what to do.</p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={onRaise} className="flex-1 rounded-[8px] bg-brand px-3 py-2.5 text-[13px] font-semibold text-white">
          Raise budget
        </button>
        <button type="button" onClick={onSwap} className="flex-1 rounded-[8px] border border-brand px-3 py-2.5 text-[13px] font-semibold text-brand">
          Swap an item
        </button>
        <button type="button" onClick={onCancel} className="rounded-[8px] border border-line px-3 py-2.5 text-[13px] font-semibold">
          Cancel
        </button>
      </div>
    </div>
  );
}
