import { formatPeso } from "@/lib/budget";
import type { Fulfillment, OrderTotals } from "@/lib/order";
import { Divider, SummaryRow } from "./primitives";

export function FeeBreakdown({
  totals,
  fulfillment,
  includeDeliveryFee,
  budget,
}: {
  totals: OrderTotals;
  fulfillment: Fulfillment;
  includeDeliveryFee: boolean;
  budget?: number | null;
}) {
  const delivery = totals.deliveryFee + totals.priorityFee;
  const counted = (yes: boolean) => (budget == null ? "" : yes ? " (in budget)" : " (not in budget)");

  return (
    <div className="flex flex-col gap-2">
      <SummaryRow label={`Food${counted(true)}`} value={formatPeso(totals.subtotal)} />
      <SummaryRow
        label={`${fulfillment === "pickup" ? "Pick-up" : "Delivery"}${counted(includeDeliveryFee && fulfillment === "delivery")}`}
        value={fulfillment === "pickup" ? "Free" : formatPeso(delivery)}
      />
      <SummaryRow label={`Service fee${counted(true)}`} value={formatPeso(totals.serviceFee)} />
      <SummaryRow label={`Tax${counted(true)}`} value={formatPeso(totals.tax)} />
      {totals.tip > 0 && <SummaryRow label="Rider tip (in budget)" value={formatPeso(totals.tip)} />}
      {totals.voucher && (
        <SummaryRow tone="brand" label={`Voucher (${totals.voucher.code})`} value={`−${formatPeso(totals.voucher.amount)}`} />
      )}
      <Divider />
      <SummaryRow tone="total" label="Total" value={formatPeso(totals.total)} />
    </div>
  );
}
