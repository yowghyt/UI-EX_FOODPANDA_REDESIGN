import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/icon";
import { PesoBadge } from "@/components/primitives";
import { RestaurantCardSmall } from "@/components/restaurant-cards";
import { listFeaturedRestaurants } from "@/lib/data";

const DEALS = ["/home/deal-1.png", "/home/deal-2.png", "/home/deal-3.png"];

const CUISINES = [
  { name: "Pizza", image: "/home/cuisine-pizza.png" },
  { name: "Chicken", image: "/home/cuisine-chicken.png" },
  { name: "Milk Tea", image: "/home/cuisine-milk-tea.png" },
  { name: "Filipino", image: "/home/cuisine-filipino.png" },
  { name: "Japanese", image: "/home/cuisine-japanese.png" },
];

export default function Home() {
  return (
    <>
      <header className="flex flex-col gap-[14px] bg-brand px-4 pb-9 pt-4">
        <div className="flex items-center gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Icon name="location" size={22} />
            <div className="min-w-0">
              <p className="flex items-center gap-[2px] text-[15px] font-semibold text-white">
                Amsterdam St, 4301
                <Icon name="chevron-down" size={16} />
              </p>
              <p className="font-alt text-[12px] text-white/85">Lucena City, Quezon</p>
            </div>
          </div>
          <Icon name="heart" size={24} alt="Favorites" />
          <Link href="/cart" aria-label="Cart">
            <Icon name="bag" size={24} />
          </Link>
        </div>
        <div className="flex items-center gap-2">
          {/* Search is a placeholder in this prototype. */}
          <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-[14px]">
            <Icon name="search" width={13.333} height={20} />
            <span className="truncate text-[14px] font-medium text-disabled">Search for shops &amp; restaurants</span>
          </div>
          <Link
            href="/budget"
            className="flex h-11 shrink-0 items-center gap-[6px] rounded-full bg-white pl-[6px] pr-[14px] text-[14px] font-semibold active:scale-95"
          >
            <PesoBadge size={32} />
            Budget
          </Link>
        </div>
      </header>

      <main className="-mt-5 flex flex-1 flex-col gap-7 rounded-t-[20px] bg-white px-4 pb-8 pt-5">
        <section className="flex flex-col gap-3" aria-label="Services">
          <div className="grid grid-cols-2 gap-3">
            <Link href="/budget" className="relative h-[200px] overflow-hidden rounded-[16px] bg-page">
              <TileText title="Food delivery" note="Order food you love" big />
              <Image src="/home/food-delivery.png" alt="" width={132} height={132} className="absolute right-[-24px] top-[84px]" />
            </Link>
            <div className="flex flex-col gap-3">
              <div className="relative h-[94px] overflow-hidden rounded-[16px] bg-page">
                <TileText title="pandamart" note="Groceries in 30 mins" />
                <Icon name="pandamart" size={30} className="absolute right-[14px] top-[50px]" />
              </div>
              <div className="relative h-[94px] overflow-hidden rounded-[16px] bg-page">
                <TileText title="Pick-up" note="Up to 50% off" noteBrand />
                <Icon name="pickup" size={30} className="absolute right-[14px] top-[50px]" />
              </div>
            </div>
          </div>
          <div className="relative h-[72px] overflow-hidden rounded-[16px] bg-page">
            <TileText title="Shops" note="Groceries, drinks & more" />
            <Icon name="shops" size={30} className="absolute right-[18px] top-[21px]" />
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <SectionHeader title="Your daily deals" />
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4">
            {DEALS.map((src, i) => (
              <Image key={src} src={src} alt={`Daily deal ${i + 1}`} width={144} height={176} className="h-44 w-36 shrink-0 rounded-[12px] object-cover" />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <SectionHeader title="Cuisines" seeAll={false} />
          <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4">
            {CUISINES.map((c) => (
              <li key={c.name} className="flex shrink-0 flex-col items-center gap-[6px]">
                <Image src={c.image} alt="" width={72} height={72} className="size-[72px] rounded-[12px] object-cover" />
                <span className="font-alt text-[12px]">{c.name}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <SectionHeader title="Top restaurants" />
          <Suspense fallback={<div className="h-[214px] animate-pulse rounded-[12px] bg-page" />}>
            <TopRestaurants />
          </Suspense>
        </section>
      </main>

      <footer className="px-4 pb-6 text-center font-alt text-[11px] text-disabled">
        Student UI/UX concept. Not affiliated with or endorsed by foodpanda or Delivery Hero. All data is sample data.
      </footer>
    </>
  );
}

async function TopRestaurants() {
  const restaurants = await listFeaturedRestaurants();
  return (
    <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4">
      {restaurants.map((r) => (
        <RestaurantCardSmall key={r.id} restaurant={r} />
      ))}
    </div>
  );
}

function TileText({ title, note, big = false, noteBrand = false }: { title: string; note: string; big?: boolean; noteBrand?: boolean }) {
  return (
    <div className="absolute left-[14px] top-[14px] flex flex-col gap-[2px]">
      <p className={`font-bold ${big ? "text-[18px]" : "text-[15px]"}`}>{title}</p>
      <p className={`font-alt text-[12px] ${noteBrand ? "font-semibold text-brand" : "text-muted"}`}>{note}</p>
    </div>
  );
}

function SectionHeader({ title, seeAll = true }: { title: string; seeAll?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-[20px] font-semibold">{title}</h2>
      {/* "See all" lists are not part of this prototype. */}
      {seeAll && <span className="font-alt text-[12px] font-semibold text-brand">See all</span>}
    </div>
  );
}
