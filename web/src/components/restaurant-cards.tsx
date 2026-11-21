import Image from "next/image";
import Link from "next/link";
import { formatPeso } from "@/lib/budget";
import type { Restaurant, RestaurantMatch } from "@/lib/types";
import { CuisineLine, DeliveryLine, FavoriteBadge, Rating } from "./restaurant-meta";

/** Home "Top restaurants" carousel card (240px wide). */
export function RestaurantCardSmall({ restaurant: r }: { restaurant: Restaurant }) {
  return (
    <Link
      href={`/restaurants/${r.id}`}
      className="flex w-60 shrink-0 flex-col overflow-hidden rounded-[12px] border border-line bg-white"
    >
      <div className="relative h-32 w-full">
        <Image src={r.image} alt="" fill sizes="240px" className="object-cover" />
        <FavoriteBadge className="right-[10px] top-[10px]" />
        {r.deliveryFee === 0 && (
          <span className="absolute left-[10px] top-[10px] rounded-full bg-brand px-2 py-[3px] font-alt text-[11px] font-semibold text-white">
            Free delivery
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1 px-[10px] pb-3 pt-[10px]">
        <div className="flex items-center gap-[6px]">
          <p className="min-w-0 flex-1 truncate text-[12px] font-bold">{r.name}</p>
          <Rating rating={r.rating} count={r.ratingCount} countSize={11} />
        </div>
        <CuisineLine cuisines={r.cuisines.slice(0, 1)} />
        <DeliveryLine fee={r.deliveryFee} etaMin={r.etaMin} etaMax={r.etaMax} />
      </div>
    </Link>
  );
}

/** Budget Finder "Restaurants within budget" card with a big photo. */
export function RestaurantCardLarge({ restaurant: r, budget }: { restaurant: RestaurantMatch; budget: number }) {
  return (
    <Link
      href={`/restaurants/${r.id}`}
      className="flex w-full flex-col overflow-hidden rounded-[12px] border border-line bg-white"
    >
      <div className="relative h-44 w-full">
        <Image src={r.image} alt="" fill sizes="(max-width: 448px) 100vw, 448px" className="object-cover" />
        <span className="absolute left-3 top-3 rounded-full bg-brand px-[10px] py-[5px] text-[12px] font-semibold text-white">
          Meals from {formatPeso(r.minPrice)}
        </span>
        <FavoriteBadge className="right-3 top-3" />
      </div>
      <div className="flex flex-col items-start gap-[6px] px-3 pb-[14px] pt-3">
        <div className="flex w-full items-center gap-2">
          <p className="min-w-0 flex-1 truncate text-[12px] font-bold">{r.name}</p>
          <Rating rating={r.rating} count={r.ratingCount} starSize={16} />
        </div>
        <CuisineLine cuisines={r.cuisines.slice(0, 1)} />
        <DeliveryLine fee={r.deliveryFee} etaMin={r.etaMin} etaMax={r.etaMax} />
        <span className="rounded-[6px] bg-brand-soft px-2 py-1 text-[12px] font-semibold text-brand">
          {r.mealsWithinBudget} {r.mealsWithinBudget === 1 ? "meal" : "meals"} under {formatPeso(budget)}
        </span>
      </div>
    </Link>
  );
}

/** "See all – Restaurants within budget" row with a thumbnail. */
export function RestaurantRow({ restaurant: r, budget }: { restaurant: RestaurantMatch; budget: number }) {
  return (
    <Link
      href={`/restaurants/${r.id}`}
      className="flex w-full items-center gap-3 rounded-[12px] border border-line bg-white py-[10px] pl-[10px] pr-3"
    >
      <div className="relative h-[104px] w-24 shrink-0 overflow-hidden rounded-[8px]">
        <Image src={r.image} alt="" fill sizes="96px" className="object-cover" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate text-[13px] font-bold">{r.name}</p>
        <div className="flex items-center gap-1 whitespace-pre text-[12px] text-muted">
          <Rating rating={r.rating} count={r.ratingCount} />
          <span className="truncate">
            <span className="text-separator">•</span>
            {"  ₱  "}
            <span className="text-separator">•</span>
            {`  ${r.cuisines[0]}`}
          </span>
        </div>
        <DeliveryLine fee={r.deliveryFee} etaMin={r.etaMin} etaMax={r.etaMax} iconSize={14} />
        <div className="flex flex-wrap items-center gap-[6px] pt-1">
          <span className="rounded-full bg-brand px-2 py-[3px] text-[11px] font-semibold text-white">
            From {formatPeso(r.minPrice)}
          </span>
          <span className="rounded-full bg-brand-soft px-2 py-[3px] text-[11px] font-semibold text-brand">
            {r.mealsWithinBudget} {r.mealsWithinBudget === 1 ? "meal" : "meals"} under {formatPeso(budget)}
          </span>
        </div>
      </div>
    </Link>
  );
}
