"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { Sprite } from "@/components/pixel/Sprite";
import { PixelImg } from "@/components/pixel/PixelImg";
import { CaveMouth } from "@/components/pixel/CaveMouth";
import { HyperText } from "@/components/pixel/HyperText";
import { warrior2, warrior3 } from "@/lib/sprites";

const P = "/props";
const ISLAND = `${P}/grass_0_80x80.png`; // grass-topped earth blob w/ cave hollow
const PLATFORM = `${P}/grass_1_48x16.png`; // thin grass platform strip
const PINE = `${P}/decor_0_27x51.png`;
const OAK = `${P}/decor_3_35x48.png`;
const BUSH = `${P}/decor_5_24x13.png`;
const BUSH_S = `${P}/decor_6_15x14.png`;
const ROCK = `${P}/decor_2_14x11.png`;
const ROCK_S = `${P}/decor_7_8x6.png`;
const SIGN = `${P}/decor_1_10x16.png`;

// Everything standing on the grass shares this baseline (px from section bottom).
const GROUND = 150;

// Alternates a character between idle and a brief "run" (footwork) so the
// standoff reads as alive rather than a single looping frame. setTimeout-based
// so it keeps ticking even where rAF is throttled; frozen under reduced motion.
function useIdleRunCycle(idleMs: number, runMs: number, offsetMs = 0) {
  const [state, setState] = useState("idle");
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const step = (s: string) => {
      if (!alive) return;
      setState(s);
      timer = setTimeout(
        () => step(s === "idle" ? "run" : "idle"),
        s === "idle" ? idleMs : runMs,
      );
    };
    const start = setTimeout(() => step("idle"), offsetMs);
    return () => {
      alive = false;
      clearTimeout(timer);
      clearTimeout(start);
    };
  }, [reduce, idleMs, runMs, offsetMs]);
  return state;
}

function goTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const w2State = useIdleRunCycle(5200, 1500, 0);
  const w3State = useIdleRunCycle(4600, 1400, 900);

  // Pointer parallax — motion values kept OUT of React state so moving the
  // mouse never re-renders the tree. Springs add weight.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 50, damping: 18, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 50, damping: 18, mass: 0.6 });

  function onMove(e: React.MouseEvent) {
    if (reduce) return;
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  }

  // Depth: distant layers drift least, foreground most.
  const hazeX = useTransform(sx, (v) => v * -6);
  const farX = useTransform(sx, (v) => v * -14);
  const farY = useTransform(sy, (v) => v * -8);
  const midX = useTransform(sx, (v) => v * -28);
  const midY = useTransform(sy, (v) => v * -16);
  const nearX = useTransform(sx, (v) => v * -46);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const skyY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, 90]);

  return (
    <section
      ref={ref}
      id="top"
      onMouseMove={onMove}
      className="relative w-full overflow-hidden"
      style={{ minHeight: "min(94dvh, 900px)" }}
    >
      {/* ---------------- SKY ---------------- */}
      <motion.div
        style={{ y: reduce ? 0 : skyY }}
        className="absolute inset-0 -z-10"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, oklch(0.24 0.06 265) 0%, oklch(0.3 0.06 250) 34%, oklch(0.42 0.07 210) 62%, oklch(0.58 0.08 120) 88%, oklch(0.66 0.09 95) 100%)",
          }}
        />
        <div className="absolute inset-0">
          {STARS.map((s, i) => (
            <span
              key={i}
              className="absolute bg-[oklch(0.95_0.02_95)]"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: s.s,
                height: s.s,
                opacity: s.o,
              }}
            />
          ))}
        </div>
      </motion.div>

      {/* ---------------- SCENE ---------------- */}
      <motion.div
        style={{ y: reduce ? 0 : sceneY }}
        className="pointer-events-none absolute inset-0 -z-[5]"
      >
        {/* Distant mountain range — silhouette band above the horizon */}
        <motion.div style={{ x: hazeX }} className="absolute inset-x-[-4%] bottom-0">
          <div
            className="absolute inset-x-0"
            style={{
              bottom: GROUND - 6,
              height: 250,
              backgroundImage: `url(/bg/mtn3.png)`,
              backgroundRepeat: "repeat-x",
              backgroundSize: "auto 100%",
              imageRendering: "pixelated",
              opacity: 0.5,
              filter: "brightness(0.62) saturate(0.55) hue-rotate(170deg)",
            }}
          />
          {/* Nearer treeline, darker — second depth band */}
          <div
            className="absolute inset-x-0"
            style={{
              bottom: GROUND - 10,
              height: 132,
              backgroundImage: `url(/bg/mtn4.png)`,
              backgroundRepeat: "repeat-x",
              backgroundSize: "auto 100%",
              imageRendering: "pixelated",
              opacity: 0.72,
              filter: "brightness(0.5) saturate(0.7) hue-rotate(150deg)",
            }}
          />
        </motion.div>

        {/* ---- FAR floating platforms (small, high, hazy) ---- */}
        <motion.div style={{ x: farX, y: farY }} className="absolute inset-0 opacity-80">
          <div className="anim-float absolute left-[13%] top-[15%] hidden md:block" style={{ animationDelay: "-2s" }}>
            <PixelImg src={PLATFORM} width={48} height={16} style={{ width: 96, height: 32 }} />
          </div>
          <div className="anim-float absolute left-[61%] top-[7%] hidden lg:block" style={{ animationDelay: "-4.5s" }}>
            <PixelImg src={PLATFORM} width={48} height={16} style={{ width: 116, height: 39 }} />
          </div>
          <div className="anim-float absolute right-[27%] top-[9%] hidden lg:block" style={{ animationDelay: "-1.4s" }}>
            <div className="relative">
              <PixelImg src={ISLAND} width={80} height={80} style={{ width: 74, height: 74 }} />
              <PixelImg src={PINE} width={27} height={51} className="absolute" style={{ width: 30, height: 56, left: 22, top: -40 }} />
            </div>
          </div>
        </motion.div>

        {/* ---- MID islands with trees ---- */}
        <motion.div style={{ x: midX, y: midY }} className="absolute inset-0">
          {/* island above the duel */}
          <div className="anim-float absolute left-[42%] top-[12%] hidden sm:block" style={{ animationDelay: "-1s" }}>
            <div className="relative">
              <PixelImg src={ISLAND} width={80} height={80} style={{ width: 150, height: 150 }} />
              <PixelImg src={PINE} width={27} height={51} className="absolute" style={{ width: 54, height: 102, left: 44, top: -70 }} />
            </div>
          </div>
          {/* left island with an oak */}
          <div className="anim-float absolute left-[17%] top-[31%] hidden md:block" style={{ animationDelay: "-3.2s" }}>
            <div className="relative">
              <PixelImg src={ISLAND} width={80} height={80} style={{ width: 106, height: 106 }} />
              <PixelImg src={OAK} width={35} height={48} className="absolute" style={{ width: 60, height: 82, left: 24, top: -58 }} />
            </div>
          </div>
          {/* platform + bush, upper right */}
          <div className="anim-float absolute right-[9%] top-[15%] hidden md:block">
            <div className="relative">
              <PixelImg src={PLATFORM} width={48} height={16} style={{ width: 168, height: 56 }} />
              <PixelImg src={BUSH} width={24} height={13} className="absolute" style={{ width: 60, height: 33, left: 20, top: -26 }} />
            </div>
          </div>
          {/* mid platform between duel and cliff */}
          <div className="anim-float absolute right-[33%] top-[27%] hidden lg:block" style={{ animationDelay: "-2.6s" }}>
            <div className="relative">
              <PixelImg src={PLATFORM} width={48} height={16} style={{ width: 128, height: 43 }} />
              <PixelImg src={BUSH_S} width={15} height={14} className="absolute" style={{ width: 34, height: 32, left: 44, top: -24 }} />
            </div>
          </div>

          {/* ---- RIGHT CLIFF: two fanged cave mouths, like the reference ---- */}
          <div className="absolute right-[-3%] top-[27%] hidden sm:block">
            <CaveMouth width={230} height={196} />
            <PixelImg src={OAK} width={35} height={48} className="absolute" style={{ width: 84, height: 115, right: 30, top: -88 }} />
          </div>
        </motion.div>

        {/* ---- GROUND: mounds, grass band, dirt underfill ---- */}
        <motion.div style={{ x: nearX }} className="absolute inset-x-0 bottom-0">
          {/* dirt underfill */}
          <div
            className="absolute inset-x-[-6%] bottom-0"
            style={{
              height: GROUND,
              backgroundColor: "oklch(0.33 0.05 55)",
              backgroundImage: "url(/tiles/dirt-bg-tiles.png)",
              backgroundSize: "44px 44px",
              imageRendering: "pixelated",
              boxShadow: "inset 0 10px 0 oklch(0.28 0.045 55)",
            }}
          />
          {/* grass top edge */}
          <div
            className="absolute inset-x-[-6%]"
            style={{
              bottom: GROUND - 6,
              height: 30,
              backgroundImage: `url(${PLATFORM})`,
              backgroundRepeat: "repeat-x",
              backgroundSize: "auto 100%",
              imageRendering: "pixelated",
            }}
          />
          {/* Raised grass plateau — steps the ground silhouette up, the way the
              reference's terrain does, instead of one flat strip. */}
          <div
            className="absolute hidden md:block"
            style={{ left: "7%", bottom: GROUND - 6, width: 240, height: 52 }}
          >
            <div
              className="absolute inset-x-0 bottom-0 top-[22px]"
              style={{
                backgroundColor: "oklch(0.33 0.05 55)",
                backgroundImage: "url(/tiles/dirt-bg-tiles.png)",
                backgroundSize: "44px 44px",
                imageRendering: "pixelated",
              }}
            />
            <div
              className="absolute inset-x-0 top-0"
              style={{
                height: 30,
                backgroundImage: `url(${PLATFORM})`,
                backgroundRepeat: "repeat-x",
                backgroundSize: "auto 100%",
                imageRendering: "pixelated",
              }}
            />
          </div>
        </motion.div>
      </motion.div>

      {/* ---------------- GROUND-LEVEL FOLIAGE (behind the duel) ---------- */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 mx-auto w-full max-w-[1600px]">
        <PixelImg src={OAK} width={35} height={48} className="absolute hidden sm:block" style={{ width: 118, height: 162, left: "3%", bottom: GROUND }} />
        {/* stands on the raised plateau */}
        <PixelImg src={PINE} width={27} height={51} className="absolute hidden md:block" style={{ width: 76, height: 144, left: "15%", bottom: GROUND + 40 }} />
        <PixelImg src={PINE} width={27} height={51} className="absolute hidden lg:block" style={{ width: 58, height: 110, left: "25%", bottom: GROUND }} />
        <PixelImg src={OAK} width={35} height={48} className="absolute hidden lg:block" style={{ width: 92, height: 126, right: "27%", bottom: GROUND }} />
        <PixelImg src={PINE} width={27} height={51} className="absolute hidden sm:block" style={{ width: 70, height: 132, right: "1%", bottom: GROUND }} />
      </div>

      {/* ---------------- FOREGROUND: the duel + ground props -------------- */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] mx-auto w-full max-w-[1600px]">
        {/* Left duelist — Pack 2, faces right. Edge-anchored transform origins
            keep the two apart when they scale down on small screens. */}
        <div
          className="absolute left-[2%] origin-bottom-left scale-[0.6] sm:left-[22%] sm:scale-[0.8] lg:left-[40%] lg:scale-100"
          style={{ bottom: GROUND }}
        >
          <Sprite
            def={warrior2}
            state={w2State}
            height={272}
            className="drop-shadow-[0_8px_0_oklch(0.1_0.02_150_/_0.45)]"
          />
        </div>
        {/* Right duelist — Pack 3, flipped to face left */}
        <div
          className="absolute right-[2%] origin-bottom-right scale-[0.6] sm:right-[6%] sm:scale-[0.8] lg:right-[9%] lg:scale-100"
          style={{ bottom: GROUND + 2 }}
        >
          <Sprite
            def={warrior3}
            state={w3State}
            height={256}
            flip
            className="drop-shadow-[0_8px_0_oklch(0.1_0.02_150_/_0.45)]"
          />
        </div>

        {/* Ground detail */}
        <PixelImg src={SIGN} width={10} height={16} className="absolute hidden lg:block" style={{ width: 30, height: 48, left: "13%", bottom: GROUND }} />
        <PixelImg src={BUSH} width={24} height={13} className="absolute hidden sm:block" style={{ width: 64, height: 35, left: "31%", bottom: GROUND - 4 }} />
        <PixelImg src={BUSH_S} width={15} height={14} className="absolute hidden md:block" style={{ width: 40, height: 37, left: "48%", bottom: GROUND - 4 }} />
        <PixelImg src={ROCK} width={14} height={11} className="absolute hidden md:block" style={{ width: 42, height: 33, right: "22%", bottom: GROUND - 2 }} />
        <PixelImg src={ROCK_S} width={8} height={6} className="absolute hidden sm:block" style={{ width: 26, height: 20, right: "38%", bottom: GROUND - 1 }} />
        <PixelImg src={BUSH} width={24} height={13} className="absolute" style={{ width: 56, height: 30, right: "10%", bottom: GROUND - 4 }} />
      </div>

      {/* Left readability scrim so the copy always clears the scenery */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-full max-w-[760px] bg-gradient-to-r from-background/85 via-background/45 to-transparent" />

      {/* ---------------- COPY ---------------- */}
      <div className="relative z-[2] mx-auto flex min-h-[inherit] max-w-[1500px] items-start px-6 pt-14 sm:px-10 sm:pt-24 lg:pt-28">
        <div className="max-w-lg">
          <p className="retro mb-3 inline-flex items-center gap-2 bg-[oklch(0.2_0.03_150_/_0.72)] px-3 py-2 text-[9px] uppercase tracking-[0.14em] text-primary ring-1 ring-primary/40 backdrop-blur-sm sm:mb-5">
            <span className="inline-block size-2 bg-primary" />
            Wayforé Studio
          </p>
          <h1 className="retro text-[clamp(1.35rem,4.4vw,2.9rem)] leading-[1.5] text-foreground [text-shadow:0_3px_0_oklch(0.12_0.02_150),0_0_18px_oklch(0.12_0.02_150)]">
            <HyperText text="Every order," />{" "}
            <HyperText text="on autopilot." className="text-primary" startDelay={260} />
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-foreground/85 [text-shadow:0_1px_6px_oklch(0.1_0.02_150)] sm:mt-6">
            Grab a potion from the arcade shop and watch your order hit the
            database, spreadsheet, and inbox in seconds.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
            <button
              onClick={() => goTo("shop")}
              className="retro group relative inline-flex items-center gap-2 bg-primary px-6 py-4 text-[11px] text-primary-foreground shadow-[0_6px_0_oklch(0.55_0.11_80),0_10px_18px_oklch(0.1_0.02_150_/_0.5)] transition-transform active:translate-y-1 active:shadow-[0_2px_0_oklch(0.55_0.11_80)]"
            >
              Enter the shop
              <span aria-hidden className="transition-transform group-hover:translate-x-1">
                ▸
              </span>
            </button>
            <button
              onClick={() => goTo("automation")}
              className="retro inline-flex items-center gap-2 bg-[oklch(0.2_0.03_150_/_0.72)] px-6 py-4 text-[11px] text-foreground ring-1 ring-border backdrop-blur-sm transition-transform active:translate-y-1"
            >
              See it run
            </button>
          </div>
        </div>
      </div>

      {/* Bottom fade into the page body */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-24 bg-gradient-to-b from-transparent to-background" />
    </section>
  );
}

// Deterministic star field (no Math.random at render → no hydration mismatch).
const STARS = [
  { x: 8, y: 10, s: 2, o: 0.9 },
  { x: 18, y: 22, s: 2, o: 0.6 },
  { x: 27, y: 8, s: 3, o: 0.8 },
  { x: 34, y: 18, s: 2, o: 0.5 },
  { x: 44, y: 12, s: 2, o: 0.7 },
  { x: 52, y: 24, s: 3, o: 0.85 },
  { x: 61, y: 9, s: 2, o: 0.6 },
  { x: 69, y: 20, s: 2, o: 0.75 },
  { x: 77, y: 14, s: 3, o: 0.8 },
  { x: 84, y: 26, s: 2, o: 0.5 },
  { x: 92, y: 11, s: 2, o: 0.7 },
  { x: 14, y: 32, s: 2, o: 0.5 },
  { x: 40, y: 30, s: 2, o: 0.55 },
  { x: 58, y: 34, s: 2, o: 0.45 },
  { x: 73, y: 32, s: 2, o: 0.5 },
];
