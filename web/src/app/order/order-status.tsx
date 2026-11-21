"use client";

import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { Divider, PesoBadge, SummaryRow } from "@/components/primitives";
import { formatPeso } from "@/lib/budget";
import { useAppState, useHydrated, type PlacedOrder } from "@/lib/store";

const MIN = 60_000;
const time = (ms: number) => new Date(ms).toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" });

/**
 * Delivery status for the last placed order. This prototype shows the
 * "on the way" stage from the Figma design; times are worked out from when
 * the order was placed.
 */
export function OrderStatus() {
  const hydrated = useHydrated();
  const { lastOrder: order } = useAppState();

  if (!hydrated) return <div className="flex-1 animate-pulse bg-page" aria-label="Loading order" />;
  if (!order) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <p className="font-semibold">No active order</p>
        <Link href="/budget" className="rounded-full bg-brand px-5 py-2.5 text-[14px] font-semibold text-white">
          Find meals within budget
        </Link>
      </main>
    );
  }

  const pickup = order.fulfillment === "pickup";
  const t0 = order.placedAt;
  const [etaMin, etaMax] = pickup
    ? [15, 20]
    : order.speed === "priority"
      ? [10 + 7, 15 + 7]
      : [order.restaurant.etaMin + 7, order.restaurant.etaMax + 7];

  const steps = pickup
    ? [
        { title: "Order confirmed", note: time(t0), state: "done" },
        { title: `${shortName(order)} is preparing your food`, note: time(t0 + 2 * MIN), state: "current" },
        { title: "Ready for pick-up", note: `Expected by ${time(t0 + etaMin * MIN)}`, state: "todo" },
      ]
    : [
        { title: "Order confirmed", note: time(t0), state: "done" },
        { title: `${shortName(order)} is preparing your food`, note: time(t0 + 2 * MIN), state: "done" },
        { title: "On the way", note: `Rider picked up your order at ${time(t0 + 16 * MIN)}`, state: "current" },
        { title: "Delivered", note: `Expected by ${time(t0 + etaMax * MIN)}`, state: "todo" },
      ];
  const progress = pickup ? [1, 0.6, 0] : [1, 1, 0.6, 0];
  const { totals, budget } = order;

  return (
    <div className="flex flex-1 flex-col bg-white">
      <div className="relative -mb-5 aspect-[375/300] w-full overflow-hidden">
        <Image src="/maps/map.png" alt="Map showing your rider's route" fill priority sizes="(max-width: 448px) 100vw, 448px" className="object-cover" />
        {!pickup && (
          <>
            <Image src="/maps/route.svg" alt="" fill unoptimized className="pointer-events-none" />
            <span className="absolute left-[16%] top-[26%] grid size-9 place-items-center rounded-full bg-white shadow-map">
              <Icon name="shop-pink" size={20} />
            </span>
            <span className="absolute left-[44.8%] top-[50%] grid size-11 place-items-center rounded-full border-[3px] border-white bg-brand shadow-map">
              <Icon name="scooter" size={24} />
            </span>
            <Icon name="home-marker" width={32} height={40} className="absolute left-[73.6%] top-[62.7%]" />
          </>
        )}
        <Link
          href="/"
          aria-label="Back to home"
          className="absolute left-4 top-4 grid size-9 place-items-center rounded-full bg-white shadow-map"
        >
          <Icon name="back-20" size={20} />
        </Link>
        <span className="absolute right-4 top-[18px] rounded-full bg-white px-[14px] py-2 text-[13px] font-semibold shadow-map">
          Help
        </span>
      </div>

      <main className="relative flex flex-1 flex-col gap-5 rounded-t-[20px] bg-white px-4 pb-7 pt-[10px] shadow-bar-up">
        <div className="flex justify-center">
          <span className="h-1 w-10 rounded-[2px] bg-separator" />
        </div>

        <div className="flex flex-col gap-[2px]">
          <p className="text-[12px] text-muted">{pickup ? "Ready for pick-up" : "Estimated arrival"}</p>
          <p className="text-[26px] font-bold">
            {time(t0 + etaMin * MIN)} – {time(t0 + etaMax * MIN)}
          </p>
          <p className="text-[13px] font-medium text-brand">
            {pickup ? `${shortName(order)} is preparing your order` : "Your rider picked up your order and is on the way"}
          </p>
        </div>

        <div className="flex gap-[6px]" aria-hidden>
          {progress.map((p, i) => (
            <div key={i} className="h-[6px] flex-1 overflow-hidden rounded-[3px] bg-[#eee]">
              <div className="h-full rounded-[3px] bg-brand" style={{ width: `${p * 100}%` }} />
            </div>
          ))}
        </div>

        <ol className="flex flex-col">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-3">
              <div className="flex flex-col items-center">
                <Icon name={s.state === "done" ? "step-done" : s.state === "current" ? "step-current" : "step-todo"} size={20} />
                {i < steps.length - 1 && <div className={`h-6 w-[2px] ${s.state === "done" ? "bg-brand" : "bg-separator"}`} />}
              </div>
              <div className={`flex min-w-0 flex-1 flex-col gap-px pb-2 ${s.state === "todo" ? "text-disabled" : ""}`}>
                <p className="text-[14px] font-semibold">{s.title}</p>
                <p className={`text-[12px] ${s.state === "todo" ? "" : "text-muted"}`}>{s.note}</p>
              </div>
            </li>
          ))}
        </ol>

        {!pickup && (
          <div className="flex items-center gap-3 rounded-[12px] border border-line p-3">
            <span className="grid size-11 place-items-center rounded-full bg-page">
              <Icon name="user" size={22} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold">Juan D.</p>
              <p className="text-[12px] text-muted">Honda Click · NAB 4821</p>
            </div>
            {/* Chat and call are not part of this prototype. */}
            <span className="grid size-10 place-items-center rounded-full border border-brand" aria-label="Chat with rider">
              <Icon name="chat" size={20} />
            </span>
            <span className="grid size-10 place-items-center rounded-full border border-brand" aria-label="Call rider">
              <Icon name="call" size={20} />
            </span>
          </div>
        )}

        {budget !== null && totals.left !== null && (
          <div className="flex items-center gap-[10px] rounded-[12px] bg-brand-soft p-3">
            {totals.left >= 0 ? <Icon name="check-circle" size={28} /> : <PesoBadge size={28} />}
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold">
                {totals.left >= 0 ? "You stayed within budget" : `${formatPeso(totals.left)} over budget`}
              </p>
              <p className="text-[12px] text-muted">
                {formatPeso(totals.budgetTotal)} spent ·{" "}
                {totals.left >= 0 ? `${formatPeso(totals.left)} under` : "over"} your {formatPeso(budget)} budget
              </p>
            </div>
          </div>
        )}

        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">Order details</h2>
            <span className="text-[12px] text-muted">#{order.id}</span>
          </div>
          <p className="flex items-center gap-2 text-[13px] font-medium">
            <Icon name="shop-dark" size={18} />
            {order.restaurant.name}
          </p>
          {order.items.map((i) => (
            <SummaryRow key={i.id} label={`${i.qty}× ${i.name}`} value={formatPeso(i.price * i.qty)} />
          ))}
          {pickup ? (
            <SummaryRow label="Pick-up" value="Free" />
          ) : (
            <SummaryRow
              label={order.speed === "priority" ? "Priority delivery" : "Standard delivery"}
              value={formatPeso(totals.deliveryFee + totals.priorityFee)}
            />
          )}
          {totals.tip > 0 && <SummaryRow label="Rider tip" value={formatPeso(totals.tip)} />}
          {totals.voucher && (
            <SummaryRow tone="brand" label={`Voucher (${totals.voucher.code})`} value={`−${formatPeso(totals.voucher.amount)}`} />
          )}
          <Divider />
          <div className="flex items-center justify-between text-[13px] font-semibold">
            <span>Total · Cash on {pickup ? "pick-up" : "delivery"}</span>
            <span>{formatPeso(totals.total)}</span>
          </div>
        </section>
      </main>
    </div>
  );
}

/** "Chowking - Grand Terminal Lucena" -> "Chowking" */
function shortName(order: PlacedOrder) {
  return order.restaurant.name.split(" - ")[0];
}
