"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BudgetBar } from "@/components/budget-bar";
import { Icon } from "@/components/icon";
import { OverBudgetPrompt } from "@/components/over-budget-prompt";
import { LeftTag, PesoBadge } from "@/components/primitives";
import { formatPeso } from "@/lib/budget";
import { computeOrder } from "@/lib/order";
import { changeQty, confirmAddToCart, leftAfterAddingFrom, setBudget, useAppState } from "@/lib/store";
import type { MenuItem, RestaurantWithMenu } from "@/lib/types";

type Entry = { item: MenuItem; left: number | null; qty: number };

const WITHIN = "Within budget";
const ALL = "All";
const POPULAR = "Popular";

export function RestaurantMenu({ restaurant }: { restaurant: RestaurantWithMenu }) {
  const state = useAppState();
  const { budget, includeDeliveryFee } = state;
  const [tab, setTab] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<{ item: MenuItem; over: number } | null>(null);

  const ownCart = state.cart.restaurant?.id === restaurant.id ? state.cart.items : [];
  const qtyOf = (id: string) => ownCart.find((i) => i.id === id)?.qty ?? 0;
  const leftFor = (price: number) => leftAfterAddingFrom(state, restaurant, price);

  const q = query.trim().toLowerCase();
  const entries: Entry[] = restaurant.menu
    .filter((item) => !q || item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q))
    .map((item) => ({ item, left: leftFor(item.price), qty: qtyOf(item.id) }));

  const categories = [...new Set(restaurant.menu.map((m) => m.category))];
  const tabs = [budget !== null ? WITHIN : ALL, POPULAR, ...categories];
  const activeTab = tab && tabs.includes(tab) ? tab : tabs[0];
  const restaurantTotals = computeOrder({
    budget,
    includeDeliveryFee,
    lines: ownCart,
    restaurantDeliveryFee: restaurant.deliveryFee,
    fulfillment: state.fulfillment,
    speed: state.speed,
    tip: state.tip,
    voucherCode: state.voucherCode,
    isNewCustomer: false,
  });
  const remaining = restaurantTotals.left;

  function add(item: MenuItem) {
    const left = leftFor(item.price);
    if (left !== null && left < 0) {
      setPending({ item, over: Math.abs(left) });
      return;
    }
    confirmAddToCart(restaurant, item);
  }

  function raiseBudget() {
    if (!pending || budget === null) return;
    setBudget(budget + pending.over);
    confirmAddToCart(restaurant, pending.item);
    setPending(null);
  }

  function swapItem() {
    if (!pending) return;
    const last = ownCart[ownCart.length - 1];
    if (last) changeQty(last.id, -1);
    confirmAddToCart(restaurant, pending.item);
    setPending(null);
  }

  return (
    <main className="flex flex-1 flex-col">
      <div className="px-4 pb-3">
        {budget !== null ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-[10px] rounded-[12px] bg-brand-soft px-3 py-[10px]">
              <PesoBadge size={28} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold">Budget mode is on</p>
                <p className="truncate text-[11px] text-muted">
                  {formatPeso(budget)} per order · {includeDeliveryFee ? "delivery fee included" : "food + fees"}
                </p>
              </div>
              <Link href="/budget" className="font-alt text-[12px] font-semibold text-brand">
                Change
              </Link>
            </div>
            <BudgetBar budget={budget} totals={restaurantTotals} />
          </div>
        ) : (
          <Link href="/budget" className="flex items-center gap-[10px] rounded-[12px] bg-brand-soft px-3 py-[10px]">
            <PesoBadge size={28} />
            <span className="flex-1 text-[13px] font-semibold">Set a budget to see what fits</span>
            <span className="font-alt text-[12px] font-semibold text-brand">Set</span>
          </Link>
        )}
      </div>

      <div className="sticky top-0 z-10 border-b border-line bg-white">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 pb-3 pt-1">
          <button
            type="button"
            onClick={() => {
              setSearching((s) => !s);
              setQuery("");
            }}
            aria-label="Search menu"
            aria-pressed={searching}
            className={`grid size-9 shrink-0 place-items-center rounded-full border ${searching ? "border-ink" : "border-line"} bg-white`}
          >
            <Icon name="search-small" width={12} height={18} />
          </button>
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              aria-pressed={t === activeTab}
              className={`shrink-0 rounded-full px-3 py-[9px] text-[13px] ${
                t === activeTab ? "bg-brand font-semibold text-white" : "border border-line bg-white font-medium"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        {searching && (
          <div className="px-4 pb-3">
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${restaurant.brand}`}
              className="h-10 w-full rounded-[8px] border border-line px-3 text-[14px] outline-none focus:border-brand"
            />
          </div>
        )}
      </div>

      {activeTab === WITHIN && remaining !== null ? (
        <>
          <MenuSection
            title="Fits your budget"
            subtitle={`You have ${formatPeso(Math.max(0, remaining))} left · sorted by price`}
            entries={entries.filter((e) => e.left! >= 0)}
            onAdd={add}
            empty="Nothing else fits. Remove or swap something in your cart."
          />
          <MenuSection
            title={ownCart.length ? "Over your remaining budget" : "Over your budget"}
            subtitle={ownCart.length ? "Remove or swap something in your cart to fit these" : "These cost more than your budget allows"}
            entries={entries.filter((e) => e.left! < 0)}
            onAdd={add}
            dimmed
          />
        </>
      ) : (
        <MenuSection
          title={activeTab}
          entries={entries.filter((e) =>
            activeTab === ALL ? true : activeTab === POPULAR ? e.item.popular : e.item.category === activeTab,
          )}
          onAdd={add}
          empty="No items here."
        />
      )}
      {pending && (
        <OverBudgetPrompt
          over={pending.over}
          onRaise={raiseBudget}
          onSwap={swapItem}
          onCancel={() => setPending(null)}
        />
      )}
    </main>
  );
}

function MenuSection({
  title,
  subtitle,
  entries,
  onAdd,
  dimmed = false,
  empty,
}: {
  title: string;
  subtitle?: string;
  entries: Entry[];
  onAdd: (item: MenuItem) => void;
  dimmed?: boolean;
  empty?: string;
}) {
  if (entries.length === 0 && !empty) return null;
  return (
    <section>
      <div className="flex flex-col gap-[2px] px-4 pb-1 pt-5">
        <h2 className="text-[18px] font-semibold">{title}</h2>
        {subtitle && <p className="text-[12px] text-muted">{subtitle}</p>}
      </div>
      {entries.length === 0 ? (
        <p className="px-4 py-4 text-[13px] text-muted">{empty}</p>
      ) : (
        <ul>
          {entries.map((e) => (
            <MenuRow key={e.item.id} entry={e} onAdd={onAdd} dimmed={dimmed || (e.left !== null && e.left < 0)} />
          ))}
        </ul>
      )}
    </section>
  );
}

function MenuRow({ entry: { item, left, qty }, onAdd, dimmed }: { entry: Entry; onAdd: (item: MenuItem) => void; dimmed: boolean }) {
  const addButton = (
    <button
      type="button"
      onClick={() => onAdd(item)}
      aria-label={qty > 0 ? `Add another ${item.name} (${qty} in cart)` : `Add ${item.name}`}
      className={`grid size-[30px] shrink-0 place-items-center rounded-full active:scale-95 ${
        qty > 0 ? "bg-brand text-[13px] font-semibold text-white" : "border border-line bg-white shadow-float"
      }`}
    >
      {qty > 0 ? qty : <Icon name={dimmed ? "plus-muted" : "plus"} size={14} />}
    </button>
  );

  return (
    <li className={`flex items-center gap-3 border-b border-line px-4 py-[14px] ${dimmed ? "opacity-50" : ""}`}>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-[14px] font-semibold">{item.name}</p>
        <p className="line-clamp-2 font-alt text-[12px] leading-[17px] text-muted">{item.description}</p>
        <div className="flex flex-wrap items-center gap-[6px] pt-[2px]">
          <span className="text-[14px] font-semibold">{formatPeso(item.price)}</span>
          {left !== null && <LeftTag left={left} />}
          {qty > 0 && <span className="font-alt text-[11px] font-semibold text-brand">{qty} in cart</span>}
        </div>
      </div>
      {item.image ? (
        <div className="relative size-[88px] shrink-0 overflow-hidden rounded-[8px]">
          <Image src={item.image} alt="" fill sizes="88px" className="object-cover" />
          <div className="absolute bottom-1 right-1">{addButton}</div>
        </div>
      ) : (
        addButton
      )}
    </li>
  );
}
