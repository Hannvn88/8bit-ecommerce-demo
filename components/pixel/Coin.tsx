// A tiny gold coin glyph for prices — an octagon with pixel bevel highlights.
// A single simple geometric mark (not a decorative illustration).
export function Coin({
  size = 14,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 ${className ?? ""}`}
      style={{
        width: size,
        height: size,
        background: "oklch(0.82 0.13 85)",
        clipPath:
          "polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)",
        boxShadow:
          "inset -2px -2px 0 oklch(0.6 0.11 68), inset 2px 2px 0 oklch(0.93 0.07 94)",
      }}
    />
  );
}
