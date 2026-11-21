"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { TopBar } from "@/components/top-bar";
import { formatPeso } from "@/lib/budget";
import { leftAfterAdding, previewVoucher, type OrderInput } from "@/lib/order";
import { setVoucher, useHydrated, useOrder } from "@/lib/store";
import { findVoucher, VOUCHERS, type Voucher } from "@/lib/vouchers";

export function VoucherPicker() {
  const router = useRouter();
  const { state, input, totals } = useOrder();
  const [picked, setPicked] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const hydrated = useHydrated();

  if (!hydrated) return <div className="flex-1 animate-pulse bg-page" aria-label="Loading vouchers" />;
  if (!state.cart.restaurant || totals.itemCount === 0) {
    return (
      <>
        <TopBar title="Vouchers" backHref="/checkout" shadow={false} />
        <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <p className="font-semibold">Add something to your cart first</p>
          <Link href="/budget" className="rounded-full bg-brand px-5 py-2.5 text-[14px] font-semibold text-white">
            Find meals within budget
          </Link>
        </main>
      </>
    );
  }

  const previews = VOUCHERS.map((v) => ({ v, ...previewVoucher(input, v) }));
  const available = previews.filter((p) => p.withVoucher?.voucher);
  const unavailable = previews.filter((p) => !p.withVoucher?.voucher);
  const best = available.reduce<(typeof available)[number] | null>(
    (b, p) => (!b || p.withVoucher!.voucher!.amount > b.withVoucher!.voucher!.amount ? p : b),
    null,
  );

  const selectedCode = picked ?? state.voucherCode ?? best?.v.code ?? null;
  const selected = available.find((p) => p.v.code === selectedCode) ?? null;
  const base = previews[0].base;

  function apply(voucherCode: string) {
    setVoucher(voucherCode);
    router.push("/checkout");
  }

  function applyTyped() {
    const v = findVoucher(code);
    if (!v) return setCodeError("We couldn't find that code.");
    const p = previews.find((x) => x.v.code === v.code)!;
    if (p.check.status === "min-order") return setCodeError(`Add ${formatPeso(p.check.shortBy)} more to use ${v.code}.`);
    if (p.check.status === "ineligible") return setCodeError(p.check.reason);
    apply(v.code);
  }

  return (
    <div className="flex flex-1 flex-col gap-2 bg-page">
      <TopBar
        title="Vouchers"
        backHref="/checkout"
        shadow={false}
        subtitle={
          totals.deliveryFee > 0
            ? `Your order: ${formatPeso(base.subtotal)} + ${formatPeso(base.deliveryFee + base.priorityFee)} delivery`
            : `Your order: ${formatPeso(base.subtotal)}`
        }
      >
        <form
          className="flex flex-col gap-1 px-4 pb-4"
          onSubmit={(e) => {
            e.preventDefault();
            applyTyped();
          }}
        >
          <div className="flex gap-2">
            <input
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setCodeError(null);
              }}
              placeholder="Enter voucher code"
              aria-label="Voucher code"
              autoCapitalize="characters"
              className="h-11 min-w-0 flex-1 rounded-[8px] border border-line px-[14px] text-[14px] uppercase outline-none placeholder:normal-case placeholder:text-disabled focus:border-brand"
            />
            <button type="submit" className="h-11 rounded-[8px] border border-brand px-[18px] text-[14px] font-semibold text-brand">
              Apply
            </button>
          </div>
          {codeError && <p className="text-[12px] text-brand">{codeError}</p>}
        </form>
      </TopBar>

      <section className="flex flex-col gap-3 bg-white p-4">
        <h2 className="text-[16px] font-semibold">Available for this order</h2>
        {available.length === 0 && <p className="text-[13px] text-muted">No vouchers work with this order yet.</p>}
        <div className="flex flex-col gap-3" role="radiogroup" aria-label="Vouchers">
          {available.map((p) => (
            <Ticket
              key={p.v.code}
              voucher={p.v}
              selected={p.v.code === selectedCode}
              onSelect={() => setPicked(p.v.code)}
              bestTag={available.length > 0 && p === best}
              hint={
                p.withVoucher!.left !== null
                  ? { text: `Leaves ${formatPeso(Math.max(0, p.withVoucher!.left))} in your budget`, brand: true }
                  : { text: `Saves ${formatPeso(p.withVoucher!.voucher!.amount)}`, brand: true }
              }
            />
          ))}
        </div>
      </section>

      {unavailable.length > 0 && (
        <section className="flex flex-col gap-3 bg-white p-4">
          <h2 className="text-[16px] font-semibold">Not available yet</h2>
          {unavailable.map((p) => (
            <Ticket key={p.v.code} voucher={p.v} selected={false} hint={unavailableHint(p.check, input)} dimmed={p.check.status === "ineligible"} />
          ))}
        </section>
      )}

      <div className="sticky bottom-0 z-20 mt-auto flex flex-col gap-[10px] bg-white px-4 pb-5 pt-[14px] shadow-bar-up">
        {selected && (
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-[6px]">
              <span className="text-[13px] text-disabled line-through">{formatPeso(base.total)}</span>
              <span className="text-[15px] font-bold">{formatPeso(selected.withVoucher!.total)} total</span>
            </span>
            {state.budget !== null && selected.withVoucher!.left !== null && (
              <span className="text-[12px] font-semibold text-brand">
                {formatPeso(selected.withVoucher!.left)} {selected.withVoucher!.left < 0 ? "over" : "left of"} {formatPeso(state.budget)}
              </span>
            )}
          </div>
        )}
        <button
          type="button"
          disabled={!selected}
          onClick={() => selected && apply(selected.v.code)}
          className="h-12 rounded-[8px] bg-brand text-[15px] font-semibold text-white hover:bg-brand-dark disabled:opacity-40"
        >
          {selected ? `Apply ${selected.v.code}` : "No voucher available"}
        </button>
        {state.voucherCode && (
          <button
            type="button"
            onClick={() => {
              setVoucher(null);
              router.push("/checkout");
            }}
            className="text-[13px] font-semibold text-muted"
          >
            Remove {state.voucherCode}
          </button>
        )}
      </div>
    </div>
  );
}

function unavailableHint(check: ReturnType<typeof previewVoucher>["check"], input: OrderInput) {
  if (check.status === "min-order") {
    const left = leftAfterAdding(input, check.shortBy);
    const fits = left === null ? "" : left >= 0 ? " · still fits your budget" : " · goes over your budget";
    return { text: `Add ${formatPeso(check.shortBy)} more to use${fits}`, brand: true };
  }
  if (check.status === "ineligible") return { text: check.reason, brand: false };
  return { text: "", brand: false };
}

function Ticket({
  voucher: v,
  selected,
  onSelect,
  bestTag = false,
  hint,
  dimmed = false,
}: {
  voucher: Voucher;
  selected: boolean;
  onSelect?: () => void;
  bestTag?: boolean;
  hint: { text: string; brand: boolean };
  dimmed?: boolean;
}) {
  const interactive = Boolean(onSelect);
  const className = `relative flex w-full items-stretch rounded-[12px] bg-white text-left ${
    selected ? "border-[1.5px] border-brand" : "border border-line"
  } ${dimmed ? "opacity-50" : ""}`;
  const notch = selected ? "notch-pink" : "notch-grey";

  const content = (
    <>
      <span
        className={`flex w-[84px] shrink-0 flex-col items-center justify-center rounded-l-[11px] px-[6px] text-center text-white ${
          interactive ? "bg-brand" : "bg-separator"
        }`}
      >
        <span className="text-[20px] font-bold">{v.stub[0]}</span>
        <span className="text-[10px] font-semibold">{v.stub[1]}</span>
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-[10px] px-[14px] py-3">
        <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <span className="flex flex-wrap items-center gap-[6px]">
            <span className="text-[14px] font-bold">{v.code}</span>
            {bestTag && (
              <span className="rounded-[4px] bg-brand-soft px-[6px] py-[2px] text-[10px] font-semibold text-brand">
                Best for your budget
              </span>
            )}
          </span>
          <span className="text-[13px] font-medium">{v.title}</span>
          <span className="text-[11px] text-muted">{v.terms}</span>
          {hint.text && <span className={`text-[11px] font-semibold ${hint.brand ? "text-brand" : "text-muted"}`}>{hint.text}</span>}
        </span>
        <Icon name={selected ? "radio-on" : "radio-off"} size={20} />
      </span>
      <Icon name={notch} size={14} className="absolute -top-2 left-[76px]" />
      <Icon name={notch} size={14} className="absolute -bottom-2 left-[76px]" />
    </>
  );

  return interactive ? (
    <button type="button" role="radio" aria-checked={selected} onClick={onSelect} className={className}>
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  );
}
