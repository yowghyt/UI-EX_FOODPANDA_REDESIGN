import type { Metadata } from "next";
import Link from "next/link";
import { CartBar } from "@/components/cart-bar";
import { Icon } from "@/components/icon";
import { TopBar } from "@/components/top-bar";
import { BudgetFinder } from "./budget-finder";

export const metadata: Metadata = { title: "Budget finder" };

export default function BudgetPage() {
  return (
    <>
      <TopBar
        backHref="/"
        titleSize={18}
        title={
          <span className="flex items-center gap-2">
            Budget finder
            <span className="rounded-[4px] bg-brand px-[6px] py-[2px] text-[10px] font-bold text-white">NEW</span>
          </span>
        }
        trailing={
          <Link href="/cart" aria-label="Cart">
            <Icon name="bag-dark" size={24} />
          </Link>
        }
      >
        <p className="flex items-center gap-2 px-4 pb-[14px] text-[14px] font-medium">
          <Icon name="location-dark" size={20} />
          Amsterdam St, 4301 Lucena City
        </p>
      </TopBar>
      <BudgetFinder />
      <CartBar />
    </>
  );
}
