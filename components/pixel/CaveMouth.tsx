import type { CSSProperties } from "react";

// A fanged cave mouth carved into an earth mass — the signature detail from the
// reference. Dirt-textured rim, a near-black throat with a little depth glow,
// and bone teeth top and bottom.
export function CaveMouth({
  width,
  height,
  className,
  style,
}: {
  width: number;
  height: number;
  className?: string;
  style?: CSSProperties;
}) {
  const rim = Math.round(Math.min(width, height) * 0.16);
  const toothH = Math.round(height * 0.16);
  return (
    <div
      className={`relative ${className ?? ""}`}
      style={{ width, height, ...style }}
      aria-hidden
    >
      {/* Earth mass */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: "oklch(0.36 0.05 55)",
          backgroundImage: "url(/tiles/dirt-bg-tiles.png)",
          backgroundSize: "40px 40px",
          imageRendering: "pixelated",
          boxShadow: "inset 0 -8px 0 oklch(0.24 0.04 55)",
        }}
      />
      {/* Throat */}
      <div
        className="absolute overflow-hidden"
        style={{ inset: rim }}
      >
        <div className="absolute inset-0 bg-[oklch(0.1_0.015_150)]" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 40%, oklch(0.2 0.03 155 / 0.9), transparent 70%)",
          }}
        />
        {/* Fangs */}
        <div
          className="teeth-top absolute inset-x-0 top-0"
          style={{ height: toothH }}
        />
        <div
          className="teeth-bottom absolute inset-x-0 bottom-0"
          style={{ height: toothH }}
        />
      </div>
    </div>
  );
}
