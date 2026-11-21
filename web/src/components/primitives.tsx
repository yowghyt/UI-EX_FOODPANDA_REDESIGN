// Small building blocks repeated across the prototype's screens.
import { formatPeso } from "@/lib/budget";

/** The light-grey "•" between meta items. */
export function Sep() {
  return <span className="text-separator">{"  •  "}</span>;
}

/** Pink circle with ₱, used for the Budget button and budget panels. */
export function PesoBadge({ size }: { size: 24 | 28 | 32 }) {
  const text = { 24: "text-[12px]", 28: "text-[14px]", 32: "text-[15px]" }[size];
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-brand font-bold text-white ${text}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      ₱
    </span>
  );
}

/** "₱53 left" (pink) or "₱37 over" (grey). */
export function LeftTag({ left, size = "sm" }: { left: number; size?: "xs" | "sm" }) {
  const over = left < 0;
  const sizing = size === "xs" ? "px-[5px] py-px text-[10px]" : "px-[6px] py-[2px] text-[11px]";
  return (
    <span
      className={`inline-flex shrink-0 whitespace-nowrap rounded-full font-semibold ${sizing} ${
        over ? "bg-track text-muted" : "bg-brand-soft text-brand"
      }`}
    >
      {formatPeso(left)} {over ? "over" : "left"}
    </span>
  );
}

/** A progress track; the fill turns grey when over budget. */
export function MeterBar({
  used,
  budget,
  height,
  track = "bg-track",
}: {
  used: number;
  budget: number;
  height: 6 | 8;
  track?: string;
}) {
  const pct = Math.max(0, Math.min(100, (used / budget) * 100));
  const over = used > budget;
  return (
    <div
      className={`w-full overflow-hidden ${track}`}
      style={{ height, borderRadius: height / 2 }}
      role="meter"
      aria-label="Budget used"
      aria-valuemin={0}
      aria-valuemax={budget}
      aria-valuenow={Math.max(0, used)}
    >
      <div
        className={`h-full transition-[width] ${over ? "bg-muted" : "bg-brand"}`}
        style={{ width: `${pct}%`, borderRadius: height / 2 }}
      />
    </div>
  );
}

/** White block on the grey cart/checkout background. */
export function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`flex w-full flex-col bg-white p-4 ${className}`}>{children}</section>;
}

export function SummaryRow({
  label,
  value,
  tone = "muted",
}: {
  label: string;
  value: string;
  tone?: "muted" | "brand" | "total";
}) {
  const styles = {
    muted: "text-[13px] text-muted",
    brand: "text-[13px] text-brand",
    total: "text-[16px] font-bold text-ink",
  }[tone];
  return (
    <div className={`flex items-center justify-between gap-3 ${styles}`}>
      <span>{label}</span>
      <span className={tone === "brand" ? "font-semibold" : ""}>{value}</span>
    </div>
  );
}

export function Divider() {
  return <div className="h-px w-full bg-line" />;
}
