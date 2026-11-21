import Link from "next/link";
import { Icon } from "./icon";

/** Screen header: back (or close) link, title and optional subtitle, with room for a trailing slot and a second row. */
export function TopBar({
  title,
  subtitle,
  backHref,
  backIcon = "back",
  titleSize = 17,
  trailing,
  children,
  shadow = true,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  backHref: string;
  backIcon?: "back" | "close";
  titleSize?: 17 | 18;
  trailing?: React.ReactNode;
  children?: React.ReactNode;
  shadow?: boolean;
}) {
  return (
    <header className={`sticky top-0 z-20 w-full bg-white ${shadow ? "shadow-bar" : ""}`}>
      <div className="flex items-center gap-3 px-4 pb-3 pt-4">
        <Link href={backHref} aria-label={backIcon === "close" ? "Close" : "Back"} className="-m-1 p-1">
          <Icon name={backIcon} size={24} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-semibold" style={{ fontSize: titleSize }}>
            {title}
          </h1>
          {subtitle && <p className="truncate text-[12px] text-muted">{subtitle}</p>}
        </div>
        {trailing}
      </div>
      {children}
    </header>
  );
}
