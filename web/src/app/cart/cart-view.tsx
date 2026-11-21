"use client";

import Link from "next/link";
import { Icon } from "@/components/icon";
import { Divider, MeterBar, PesoBadge, Section, SummaryRow } from "@/components/primitives";
import { itemsThatFit, SuggestionCard } from "@/components/suggestions";
import { TopBar } from "@/components/top-bar";
import { bestVoucher } from "@/lib/best-voucher";
import { etaLabel, formatPeso } from "@/lib/budget";
import { leftAfterAdding } from "@/lib/order";
import { changeQty, setFulfillment, useHydrated, useOrder } from "@/lib/store";
import { useRestaurant } from "@/lib/use-restaurant";

export function CartView() {
  const { state, input, totals } = useOrder();
  const { cart, budget, fulfillment, includeDeliveryFee } = state;
  const restaurant = useRestaurant(cart.restaurant?.id);
  const hydrated = useHydrated();

  if (!hydrated) return <div className="flex-1 animate-pulse bg-page" aria-label="Loading cart" />;
  if (!cart.restaurant || cart.items.length === 0) {
    return (
      <>
        <TopBar title="Cart" backHref="/budget" backIcon="close" shadow={false} />
        <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <p className="font-semibold">Your cart is empty</p>
          <Link href="/budget" className="rounded-full bg-brand px-5 py-2.5 text-[14px] font-semibold text-white">
            Find meals within budget
          </Link>
        </main>
      </>
    );
  }

  const r = cart.restaurant;
  const lastItem = cart.items[cart.items.length - 1];
  const leftIfMore = leftAfterAdding(input, lastItem.price);
  const suggestions = itemsThatFit(restaurant, state, input, 6);
  const voucherTip = state.voucherCode ? null : bestVoucher(input);
  const pickupSaving = includeDeliveryFee && r.deliveryFee > 0;

  return (
    <div className="flex flex-1 flex-col gap-2 bg-page">
      <TopBar title="Cart" subtitle={r.name} backHref={`/restaurants/${r.id}`} backIcon="close" shadow={false}>
        <div className="px-4 pb-4">
          <div className="flex gap-1 rounded-[10px] bg-page p-1" role="radiogroup" aria-label="Delivery or pick-up">
            <ModeOption
              selected={fulfillment === "delivery"}
              onSelect={() => setFulfillment("delivery")}
              label="Delivery"
              note={etaLabel(r.etaMin, r.etaMax)}
            />
            <ModeOption
              selected={fulfillment === "pickup"}
              onSelect={() => setFulfillment("pickup")}
              label="Pick-up"
              note={pickupSaving ? `Saves ${formatPeso(r.deliveryFee)} of your budget` : "Ready in about 15 min"}
              noteBrand={pickupSaving}
            />
          </div>
        </div>
      </TopBar>

      <Section className="gap-3">
        {budget !== null && totals.left !== null ? (
          <div className="flex flex-col gap-2 rounded-[12px] bg-brand-soft px-3 pb-[14px] pt-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[14px] font-semibold">
                <PesoBadge size={24} />
                {formatPeso(budget)} budget
              </span>
              <Link href="/budget" className="font-alt text-[12px] font-semibold text-brand">
                Change
              </Link>
            </div>
            <MeterBar used={totals.budgetTotal} budget={budget} height={8} track="bg-brand-line" />
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-muted">
                {formatPeso(totals.budgetTotal)} used
                {includeDeliveryFee && totals.deliveryFee > 0 ? ` (incl. ${formatPeso(totals.deliveryFee)} delivery)` : ""}
              </span>
              <span className={`font-semibold ${totals.left < 0 ? "text-ink" : "text-brand"}`}>
                {formatPeso(totals.left)} {totals.left < 0 ? "over" : "left"}
              </span>
            </div>
          </div>
        ) : (
          <Link href="/budget" className="flex items-center gap-2 rounded-[12px] bg-brand-soft p-3 text-[14px] font-semibold">
            <PesoBadge size={24} />
            Set a budget to track this order
          </Link>
        )}

        {voucherTip && (
          <div className="flex items-center gap-[10px] rounded-[10px] border border-dashed border-brand px-3 py-[10px]">
            <Icon name="voucher" size={24} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">
                {voucherTip.code} can save you {formatPeso(voucherTip.saving)}
              </p>
              <p className="text-[12px] text-muted">
                {voucherTip.left !== null
                  ? `Apply it at checkout to get ${formatPeso(voucherTip.left)} left in your budget`
                  : "Apply it at checkout"}
              </p>
            </div>
          </div>
        )}
      </Section>

      <Section className="gap-3">
        <h2 className="text-[16px] font-semibold">Your items</h2>
        {cart.items.map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
              <p className="text-[14px] font-semibold">{item.name}</p>
              <p className="text-[12px] text-muted">Regular · no add-ons</p>
              <p className="pt-1 text-[14px] font-semibold">{formatPeso(item.price * item.qty)}</p>
            </div>
            <div className="flex items-center gap-[14px] rounded-full border border-line px-[10px] py-[7px]">
              <button
                type="button"
                onClick={() => changeQty(item.id, -1)}
                aria-label={item.qty === 1 ? `Remove ${item.name}` : `One less ${item.name}`}
                className="grid size-4 place-items-center"
              >
                {item.qty === 1 ? (
                  <Icon name="remove" size={16} />
                ) : (
                  <span className="block h-[1.5px] w-3 rounded bg-muted" aria-hidden />
                )}
              </button>
              <span className="min-w-3 text-center text-[14px] font-semibold">{item.qty}</span>
              <button type="button" onClick={() => changeQty(item.id, 1)} aria-label={`One more ${item.name}`}>
                <Icon name="plus" size={14} />
              </button>
            </div>
          </div>
        ))}
        {leftIfMore !== null && (
          <p className="rounded-[8px] bg-page px-[10px] py-[6px] text-[12px] text-muted">
            Adding 1 more {lastItem.name}{" "}
            {leftIfMore >= 0
              ? `leaves ${formatPeso(leftIfMore)} in your budget`
              : `puts you ${formatPeso(leftIfMore)} over budget`}
          </p>
        )}
        <Link href={`/restaurants/${r.id}`} className="flex items-center gap-[6px] pt-[2px] text-[13px] font-semibold text-brand">
          <Icon name="plus" size={14} />
          Add more items
        </Link>
      </Section>

      {restaurant && suggestions.length > 0 && totals.left !== null && (
        <Section className="gap-[10px]">
          <h2 className="text-[16px] font-semibold">Fits your remaining {formatPeso(Math.max(0, totals.left))}</h2>
          <p className="text-[12px] text-muted">Popular with {cart.items[0].name}</p>
          <div className="no-scrollbar -mx-4 flex gap-[10px] overflow-x-auto px-4">
            {suggestions.map(({ item, left }) => (
              <SuggestionCard key={item.id} restaurant={restaurant} item={item} left={left} className="w-40 shrink-0" />
            ))}
          </div>
        </Section>
      )}

      <Section className="gap-2" >
        <div id="summary" className="flex flex-col gap-2">
          <SummaryRow label="Subtotal" value={formatPeso(totals.subtotal)} />
          {fulfillment === "delivery" ? (
            <SummaryRow
              label={state.speed === "priority" ? "Priority delivery" : "Standard delivery"}
              value={formatPeso(totals.deliveryFee + totals.priorityFee)}
            />
          ) : (
            <SummaryRow label="Pick-up" value="Free" />
          )}
          {totals.tip > 0 && <SummaryRow label="Rider tip" value={formatPeso(totals.tip)} />}
          {totals.voucher && (
            <SummaryRow tone="brand" label={`Voucher (${totals.voucher.code})`} value={`−${formatPeso(totals.voucher.amount)}`} />
          )}
          <Divider />
          <SummaryRow tone="total" label="Total (incl. fees and tax)" value={formatPeso(totals.total)} />
        </div>
      </Section>

      <div className="sticky bottom-0 z-20 mt-auto flex flex-col gap-[10px] bg-white px-4 pb-5 pt-[14px] shadow-bar-up">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[14px] font-semibold">Total</span>
            <a href="#summary" className="font-alt text-[12px] font-semibold text-brand">
              See summary
            </a>
          </div>
          <span className="text-[16px] font-bold">{formatPeso(totals.total)}</span>
        </div>
        <Link
          href="/checkout"
          className="grid h-12 place-items-center rounded-[8px] bg-brand text-[15px] font-semibold text-white hover:bg-brand-dark"
        >
          Review payment and address
        </Link>
      </div>
    </div>
  );
}

function ModeOption({
  selected,
  onSelect,
  label,
  note,
  noteBrand = false,
}: {
  selected: boolean;
  onSelect: () => void;
  label: string;
  note: string;
  noteBrand?: boolean;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`flex min-w-0 flex-1 flex-col items-center gap-px rounded-[8px] py-2 ${
        selected ? "bg-white shadow-[0_1px_4px_0_rgb(0_0_0/0.1)]" : ""
      }`}
    >
      <span className={`text-[13px] ${selected ? "font-semibold" : "font-medium text-muted"}`}>{label}</span>
      <span className={`truncate text-[11px] ${noteBrand ? "font-semibold text-brand" : "text-muted"}`}>{note}</span>
    </button>
  );
}
