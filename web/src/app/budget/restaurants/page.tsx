import type { Metadata } from "next";
import { CartBar } from "@/components/cart-bar";
import { RestaurantsList } from "./restaurants-list";

export const metadata: Metadata = { title: "Restaurants within budget" };

export default function RestaurantsPage() {
  return (
    <>
      <RestaurantsList />
      <CartBar />
    </>
  );
}
