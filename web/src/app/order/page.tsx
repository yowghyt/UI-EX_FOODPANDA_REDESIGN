import type { Metadata } from "next";
import { OrderStatus } from "./order-status";

export const metadata: Metadata = { title: "Your order" };

export default function OrderPage() {
  return <OrderStatus />;
}
