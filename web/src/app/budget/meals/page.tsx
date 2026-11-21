import type { Metadata } from "next";
import { CartBar } from "@/components/cart-bar";
import { MealsList } from "./meals-list";

export const metadata: Metadata = { title: "Meals within budget" };

export default function MealsPage() {
  return (
    <>
      <MealsList />
      <CartBar />
    </>
  );
}
