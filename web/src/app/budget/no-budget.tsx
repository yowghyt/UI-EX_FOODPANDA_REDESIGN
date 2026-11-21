"use client";

import Link from "next/link";
import { useHydrated } from "@/lib/store";

export function NoBudget() {
  // The saved budget loads right after hydration; don't flash this message first.
  if (!useHydrated()) return <div className="flex-1" />;
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="font-semibold">Set a budget first</p>
      <Link href="/budget" className="rounded-full bg-brand px-5 py-2.5 text-[14px] font-semibold text-white">
        Open Budget finder
      </Link>
    </main>
  );
}
