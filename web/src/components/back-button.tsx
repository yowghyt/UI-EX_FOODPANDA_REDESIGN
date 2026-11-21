"use client";

import { useRouter } from "next/navigation";
import { Icon } from "./icon";

/** Round white back button for screens with a photo or map header. Goes back in history, or to `fallback`. */
export function FloatingBackButton({ fallback, className = "" }: { fallback: string; className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label="Back"
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
      className={`absolute left-4 top-4 z-10 grid size-9 place-items-center rounded-full bg-white shadow-float ${className}`}
    >
      <Icon name="back-20" size={20} />
    </button>
  );
}
