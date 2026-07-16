import type { CSSProperties } from "react";

// Plain <img> with nearest-neighbour scaling — the only correct way to blow up
// pixel art. next/image would resample and smear it, so we opt out on purpose.
export function PixelImg({
  src,
  width,
  height,
  alt = "",
  className,
  style,
}: {
  src: string;
  width: number;
  height: number;
  alt?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      width={width}
      height={height}
      alt={alt}
      aria-hidden={alt === ""}
      draggable={false}
      className={`pixelated select-none ${className ?? ""}`}
      style={style}
    />
  );
}
