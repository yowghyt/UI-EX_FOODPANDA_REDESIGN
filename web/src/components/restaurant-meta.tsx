// Rating, cuisine and delivery lines shared by restaurant cards and the menu header.
import { deliveryLabel, etaLabel } from "@/lib/budget";
import { Icon } from "./icon";
import { Sep } from "./primitives";

export function Rating({
  rating,
  count,
  starSize = 14,
  countSize = 12,
}: {
  rating: number;
  count: string;
  starSize?: 14 | 16;
  countSize?: 11 | 12;
}) {
  return (
    <span className="inline-flex shrink-0 items-center gap-[3px]">
      <Icon name={starSize === 16 ? "star-16" : "star"} size={starSize} />
      <span className="text-[12px] font-semibold">{rating.toFixed(1)}</span>
      <span className="font-alt text-muted" style={{ fontSize: countSize }}>
        ({count})
      </span>
    </span>
  );
}

/** "₱  •  Chinese" */
export function CuisineLine({ cuisines }: { cuisines: string[] }) {
  return (
    <p className="whitespace-pre text-[12px] text-muted">
      ₱
      {cuisines.map((c) => (
        <span key={c}>
          <Sep />
          {c}
        </span>
      ))}
    </p>
  );
}

/** Scooter icon + "₱19 delivery  •  20–30 min" */
export function DeliveryLine({
  fee,
  etaMin,
  etaMax,
  short = false,
  iconSize = 16,
  textSize = 12,
}: {
  fee: number;
  etaMin: number;
  etaMax: number;
  short?: boolean;
  iconSize?: 14 | 16;
  textSize?: 11 | 12;
}) {
  return (
    <span className="inline-flex items-center gap-[6px]">
      <Icon name={iconSize === 14 ? "delivery-14" : "delivery"} size={iconSize} />
      <span className="whitespace-pre text-muted" style={{ fontSize: textSize }}>
        {deliveryLabel(fee, short)}
        <Sep />
        {etaLabel(etaMin, etaMax)}
      </span>
    </span>
  );
}

/** White heart circle in a photo's corner (decorative in this prototype). */
export function FavoriteBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`absolute grid size-6 place-items-center rounded-full border border-fav-border bg-white ${className}`}
      aria-hidden
    >
      <Icon name="favorite" size={16} />
    </span>
  );
}
