import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FloatingBackButton } from "@/components/back-button";
import { CartBar } from "@/components/cart-bar";
import { Icon } from "@/components/icon";
import { CuisineLine, DeliveryLine, Rating } from "@/components/restaurant-meta";
import { getRestaurant } from "@/lib/data";
import { RestaurantMenu } from "./restaurant-menu";

export default function RestaurantPage({ params }: PageProps<"/restaurants/[id]">) {
  // params and the DB read are request-time data, so they go inside Suspense
  // (required with cacheComponents). The fallback is the static shell.
  return (
    <Suspense fallback={<MenuSkeleton />}>
      <Menu params={params} />
    </Suspense>
  );
}

async function Menu({ params }: Pick<PageProps<"/restaurants/[id]">, "params">) {
  const { id } = await params;
  const restaurant = await getRestaurant(id);
  if (!restaurant) notFound();

  return (
    <>
      <div className="relative h-[150px] w-full overflow-hidden">
        <Image src={restaurant.image} alt="" fill priority sizes="(max-width: 448px) 100vw, 448px" className="object-cover" />
        <FloatingBackButton fallback="/budget" />
        <Link href="/" className="absolute right-4 top-4 rounded-full bg-white px-3 py-2 text-[12px] font-semibold text-brand shadow-float">
          Home
        </Link>
        <span className="absolute right-4 top-[58px] grid size-9 place-items-center rounded-full bg-white shadow-float" aria-hidden>
          <Icon name="heart-dark" size={20} />
        </span>
      </div>

      <div className="flex flex-col gap-[6px] px-4 pb-3 pt-4">
        <h1 className="text-[20px] font-bold">{restaurant.name}</h1>
        <CuisineLine cuisines={restaurant.cuisines} />
        <div className="flex items-center justify-between gap-2 pt-[2px]">
          <div className="flex min-w-0 items-center gap-1">
            <Rating rating={restaurant.rating} count={restaurant.ratingCount} starSize={16} />
            <span className="font-alt text-[12px] text-separator">•</span>
            <DeliveryLine fee={restaurant.deliveryFee} etaMin={restaurant.etaMin} etaMax={restaurant.etaMax} />
          </div>
          <span className="shrink-0 font-alt text-[12px] font-semibold text-brand">More info</span>
        </div>
      </div>

      <RestaurantMenu restaurant={restaurant} />
      <CartBar />
    </>
  );
}

function MenuSkeleton() {
  return (
    <div className="animate-pulse" aria-label="Loading menu">
      <div className="h-[150px] bg-line" />
      <div className="space-y-3 p-4">
        <div className="h-6 w-2/3 rounded bg-line" />
        <div className="h-4 w-1/3 rounded bg-line" />
        <div className="h-12 rounded-[12px] bg-brand-soft" />
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-16 rounded bg-page" />
        ))}
      </div>
    </div>
  );
}
