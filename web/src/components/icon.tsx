import Image from "next/image";

/** An SVG from public/icons, drawn at its design size. Decorative unless `alt` is set. */
export function Icon({
  name,
  size,
  width = size,
  height = size,
  alt = "",
  className,
}: {
  name: string;
  size?: number;
  width?: number;
  height?: number;
  alt?: string;
  className?: string;
}) {
  return (
    <Image
      src={`/icons/${name}.svg`}
      width={width}
      height={height}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      unoptimized
      className={`shrink-0 ${className ?? ""}`}
    />
  );
}
