"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icon";
import { Divider, MeterBar, PesoBadge, Section, SummaryRow } from "@/components/primitives";
import { itemsThatFit, SuggestionCard } from "@/components/suggestions";
import { TopBar } from "@/components/top-bar";
import { etaLabel, formatPeso } from "@/lib/budget";
import { computeOrder, previewVoucher, PRIORITY_FEE, TIP_OPTIONS } from "@/lib/order";
import { placeOrder, setSpeed, setTip, useHydrated, useOrder } from "@/lib/store";
import { useRestaurant } from "@/lib/use-restaurant";
import { VOUCHERS } from "@/lib/vouchers";

export function CheckoutView() {
  const router = useRouter();
  const { state, input, totals } = useOrder();
  const { cart, budget, fulfillment, speed, tip } = state;
  const restaurant = useRestaurant(cart.restaurant?.id);
  const hydrated = useHydrated();

  if (!hydrated) return <div className="flex-1 animate-pulse bg-page" aria-label="Loading checkout" />;
  if (!cart.restaurant || cart.items.length === 0) {
    return (
      <>
        <TopBar title="Checkout" backHref="/cart" shadow={false} />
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
  const pickup = fulfillment === "pickup";
  const addOns = itemsThatFit(restaurant, state, input, 2);
  const priorityLeft = computeOrder({ ...input, speed: "priority" }).left;
  const workingVouchers = VOUCHERS.filter((v) => previewVoucher(input, v).check.status === "ok").length;

  function submit() {
    if (placeOrder()) router.push("/order");
  }

  return (
    <div className="flex flex-1 flex-col gap-2 bg-page">
      <TopBar title="Checkout" subtitle={r.name} backHref="/cart" shadow={false} />

      <Section className="gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold">{pickup ? "Pick-up from" : "Delivery address"}</h2>
          {!pickup && <span className="font-alt text-[12px] font-semibold text-brand">Edit</span>}
        </div>
        <div className="relative h-[120px] w-full overflow-hidden rounded-[12px]">
          <Image src="/maps/map.png" alt="Map of the delivery area" fill sizes="(max-width: 448px) 100vw, 448px" className="object-cover" />
          <Icon name="pin" width={32} height={40} className="absolute left-1/2 top-[22px] -translate-x-1/2" />
        </div>
        <div className="flex items-center gap-[10px]">
          <Icon name="location-dark" size={20} />
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold">{pickup ? r.name : "Amsterdam St, 4301"}</p>
            <p className="text-[12px] text-muted">Lucena City, Quezon</p>
          </div>
        </div>
        {!pickup && (
          <input
            placeholder="Note to rider – e.g. building, landmark"
            aria-label="Note to rider"
            className="h-11 w-full rounded-[8px] border border-line px-3 text-[13px] outline-none placeholder:text-disabled focus:border-brand"
          />
        )}
      </Section>

      <Section className="gap-3">
        <h2 className="text-[16px] font-semibold">{pickup ? "Pick-up" : "Delivery options"}</h2>
        {pickup ? (
          <Option selected title="Pick-up at the restaurant" note="Ready in about 15 min" price="Free" />
        ) : (
          <div className="flex flex-col gap-3" role="radiogroup" aria-label="Delivery speed">
            <Option
              selected={speed === "standard"}
              onSelect={() => setSpeed("standard")}
              title="Standard"
              note={etaLabel(r.etaMin, r.etaMax)}
              price={r.deliveryFee === 0 ? "Free" : formatPeso(r.deliveryFee)}
            />
            <Option
              selected={speed === "priority"}
              onSelect={() => setSpeed("priority")}
              title="Priority"
              note={`10–15 min${
                priorityLeft === null ? "" : priorityLeft >= 0 ? " · still within budget" : ` · ${formatPeso(priorityLeft)} over budget`
              }`}
              price={`+${formatPeso(PRIORITY_FEE)}`}
            />
          </div>
        )}
      </Section>

      {budget !== null && totals.left !== null && (
        <Section>
          <div className="flex flex-col gap-[10px] rounded-[12px] bg-brand-soft px-3 pb-[14px] pt-3">
            <div className="flex items-center gap-[10px]">
              {totals.left >= 0 ? <Icon name="check-circle" size={28} /> : <PesoBadge size={28} />}
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold">
                  {totals.left >= 0
                    ? `Within your ${formatPeso(budget)} budget`
                    : `${formatPeso(totals.left)} over your ${formatPeso(budget)} budget`}
                </p>
                <p className="text-[12px] text-muted">
                  {formatPeso(totals.budgetTotal)} total ·{" "}
                  {totals.left >= 0 ? `${formatPeso(totals.left)} left` : "remove an item or apply a voucher"}
                </p>
              </div>
              <Link href="/budget" className="font-alt text-[12px] font-semibold text-brand">
                Change
              </Link>
            </div>
            <MeterBar used={totals.budgetTotal} budget={budget} height={6} track="bg-brand-line" />
          </div>
        </Section>
      )}

      <Section className="gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold">Your order</h2>
          <Link href={`/restaurants/${r.id}`} className="font-alt text-[12px] font-semibold text-brand">
            Add items
          </Link>
        </div>
        {cart.items.map((item) => (
          <div key={item.id} className="flex items-center gap-[10px]">
            <span className="rounded-[6px] border border-line px-2 py-1 text-[13px] font-semibold">{item.qty}×</span>
            <span className="min-w-0 flex-1 text-[14px] font-medium">{item.name}</span>
            <span className="text-[14px] font-medium">{formatPeso(item.price * item.qty)}</span>
          </div>
        ))}
        {restaurant && addOns.length > 0 && budget !== null && (
          <>
            <div className="flex flex-col gap-px pt-1">
              <p className="text-[13px] font-semibold">Still fits your budget</p>
              <p className="text-[12px] text-muted">Add one and stay under {formatPeso(budget)}</p>
            </div>
            <div className="flex gap-[10px]">
              {addOns.map(({ item, left }) => (
                <SuggestionCard key={item.id} restaurant={restaurant} item={item} left={left} className="min-w-0 flex-1" />
              ))}
            </div>
          </>
        )}
      </Section>

      <Link
        href="/checkout/vouchers"
        className={`flex items-center gap-3 px-4 py-[14px] ${totals.voucher ? "bg-brand-soft" : "bg-white"}`}
      >
        <Icon name="voucher" size={24} />
        <span className="min-w-0 flex-1">
          {totals.voucher ? (
            <>
              <span className="block text-[14px] font-semibold">{totals.voucher.code} applied</span>
              <span className="block text-[12px] text-brand">{formatPeso(totals.voucher.amount)} off your order · tap to change</span>
            </>
          ) : (
            <>
              <span className="block text-[14px] font-semibold">Apply a voucher</span>
              <span className={`block text-[12px] ${workingVouchers ? "text-brand" : "text-muted"}`}>
                {workingVouchers
                  ? `${workingVouchers} ${workingVouchers === 1 ? "voucher works" : "vouchers work"} with this order`
                  : "See vouchers and what they need"}
              </span>
            </>
          )}
        </span>
        {totals.voucher && <span className="text-[14px] font-semibold text-brand">−{formatPeso(totals.voucher.amount)}</span>}
        <Icon name="chevron-right" size={20} />
      </Link>

      <Section className="gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold">Payment method</h2>
          <span className="font-alt text-[12px] font-semibold text-brand">Change</span>
        </div>
        <p className="flex items-center gap-[10px] text-[14px] font-medium">
          <Icon name="cash" size={24} />
          Cash on {pickup ? "pick-up" : "delivery"}
        </p>
      </Section>

      {!pickup && (
        <Section className="gap-3">
          <h2 className="text-[16px] font-semibold">Tip your rider</h2>
          <p className="text-[12px] text-muted">100% of the tip goes to your rider. Tips count toward your budget.</p>
          <div className="flex gap-2" role="radiogroup" aria-label="Rider tip">
            {TIP_OPTIONS.map((amount) => {
              const selected = tip === amount;
              return (
                <button
                  key={amount}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setTip(amount)}
                  className={`min-w-0 flex-1 rounded-full border py-2 text-[13px] ${
                    selected ? "border-brand bg-brand-soft font-semibold text-brand" : "border-line bg-white font-medium"
                  }`}
                >
                  {amount === 0 ? "Not now" : formatPeso(amount)}
                </button>
              );
            })}
          </div>
        </Section>
      )}

      <Section className="gap-2">
        <SummaryRow label="Subtotal" value={formatPeso(totals.subtotal)} />
        {pickup ? (
          <SummaryRow label="Pick-up" value="Free" />
        ) : (
          <SummaryRow
            label={speed === "priority" ? "Priority delivery" : "Standard delivery"}
            value={formatPeso(totals.deliveryFee + totals.priorityFee)}
          />
        )}
        {totals.tip > 0 && <SummaryRow label="Rider tip" value={formatPeso(totals.tip)} />}
        {totals.voucher && (
          <SummaryRow tone="brand" label={`Voucher (${totals.voucher.code})`} value={`−${formatPeso(totals.voucher.amount)}`} />
        )}
        <Divider />
        <SummaryRow tone="total" label="Total (incl. VAT)" value={formatPeso(totals.total)} />
      </Section>

      <div className="sticky bottom-0 z-20 mt-auto flex flex-col gap-[10px] bg-white px-4 pb-5 pt-[14px] shadow-bar-up">
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-semibold">Total</span>
          <span className="text-[16px] font-bold">{formatPeso(totals.total)}</span>
        </div>
        <button
          type="button"
          onClick={submit}
          className="h-12 rounded-[8px] bg-brand text-[15px] font-semibold text-white hover:bg-brand-dark"
        >
          Place order
        </button>
      </div>
    </div>
  );
}

function Option({
  selected,
  onSelect,
  title,
  note,
  price,
}: {
  selected: boolean;
  onSelect?: () => void;
  title: string;
  note: string;
  price: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`flex w-full items-center gap-[10px] rounded-[10px] p-3 text-left ${
        selected ? "border-[1.5px] border-brand" : "border border-line"
      }`}
    >
      <Icon name={selected ? "radio-on" : "radio-off"} size={20} />
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-semibold">{title}</span>
        <span className="block text-[12px] text-muted">{note}</span>
      </span>
      <span className="text-[13px] font-medium">{price}</span>
    </button>
  );
}
