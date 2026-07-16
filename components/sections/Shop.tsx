"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { CATALOG } from "@/lib/catalog";
import { useShop } from "@/lib/shop-store";
import { playSfx } from "@/lib/audio";
import { ProductCard } from "./ProductCard";
import { Coin } from "@/components/pixel/Coin";

const GAP = 20; // px between cards; must match the `gap` on the track

// How many cards are visible at once, by breakpoint.
function usePerPage() {
  const [pp, setPp] = useState(3);
  useEffect(() => {
    const lg = window.matchMedia("(min-width:1024px)");
    const md = window.matchMedia("(min-width:640px)");
    const apply = () => setPp(lg.matches ? 3 : md.matches ? 2 : 1);
    apply();
    lg.addEventListener("change", apply);
    md.addEventListener("change", apply);
    return () => {
      lg.removeEventListener("change", apply);
      md.removeEventListener("change", apply);
    };
  }, []);
  return pp;
}

export function Shop() {
  const perPage = usePerPage();
  const [start, setStart] = useState(0);
  const reduce = useReducedMotion();
  const { cartCount, cartTotal } = useShop();

  // Measure the viewport width so we can translate the track by exact card
  // steps (layout itself is CSS calc, so there's never a zero-width flash).
  const viewportRef = useRef<HTMLDivElement>(null);
  const [vw, setVw] = useState(0);
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setVw(el.clientWidth));
    ro.observe(el);
    setVw(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const maxStart = Math.max(0, CATALOG.length - perPage);
  // Keep the window in range when the breakpoint (perPage) changes.
  useEffect(() => {
    setStart((s) => Math.min(s, maxStart));
  }, [maxStart]);

  const basis = vw > 0 ? (vw - (perPage - 1) * GAP) / perPage : 0;
  const step = basis + GAP;
  const x = -start * step;

  const move = (d: number) => {
    setStart((s) => {
      const next = Math.max(0, Math.min(s + d, maxStart));
      if (next !== s) playSfx("pluck");
      return next;
    });
  };

  const atStart = start <= 0;
  const atEnd = start >= maxStart;
  const positions = maxStart + 1; // number of dot stops

  return (
    <section
      id="shop"
      className="relative border-t-4 border-border/60 bg-background py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[1280px] px-6 sm:px-10">
        {/* Header — left aligned, arrows on the right */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="retro mb-4 text-[10px] uppercase tracking-[0.16em] text-primary">
              The Merchant&apos;s Stall
            </p>
            <h2 className="font-heading text-[clamp(1.1rem,2.6vw,1.7rem)] leading-relaxed text-foreground">
              Stock up, then check out
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">
              Seven wares, live inventory. Add a few to your satchel. Each
              purchase is a real order the automation will process below.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ArrowButton
              dir="left"
              disabled={atStart}
              onClick={() => move(-1)}
            />
            <span className="retro w-14 text-center text-[9px] text-muted-foreground">
              {start + 1}/{positions}
            </span>
            <ArrowButton dir="right" disabled={atEnd} onClick={() => move(1)} />
          </div>
        </div>

        {/* Carousel viewport */}
        <div ref={viewportRef} className="mt-10 overflow-hidden">
          <div
            className="flex"
            style={{
              gap: GAP,
              transform: `translateX(${x}px)`,
              transition: reduce
                ? "none"
                : "transform 460ms var(--ease-out-quart)",
              willChange: "transform",
            }}
          >
            {CATALOG.map((product) => (
              <div
                key={product.id}
                className="shrink-0"
                style={{
                  flex: `0 0 calc((100% - ${(perPage - 1) * GAP}px) / ${perPage})`,
                }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>

        {/* Dots */}
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: positions }).map((_, i) => (
            <button
              key={i}
              aria-label={`Go to position ${i + 1}`}
              onClick={() => {
                setStart(i);
                playSfx("pluck");
              }}
              className={`h-2.5 transition-all ${
                i === start
                  ? "w-6 bg-primary"
                  : "w-2.5 bg-border hover:bg-muted-foreground"
              }`}
            />
          ))}
        </div>

        {/* Satchel bridge → checkout */}
        <div className="mt-10 flex justify-center">
          {cartCount > 0 ? (
            <button
              onClick={() =>
                document
                  .getElementById("checkout")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="group inline-flex items-center gap-3 border-2 border-primary/60 bg-[oklch(0.26_0.03_152)] px-5 py-3 text-sm text-foreground transition-transform active:translate-y-0.5"
            >
              <span className="retro text-[10px] text-primary">SATCHEL</span>
              <span className="text-muted-foreground">
                {cartCount} {cartCount === 1 ? "ware" : "wares"} ·
              </span>
              <span className="inline-flex items-center gap-1.5 font-heading text-[12px]">
                <Coin size={13} />
                {cartTotal}
              </span>
              <span className="retro text-[10px] text-primary">
                CHECKOUT{" "}
                <span className="inline-block transition-transform group-hover:translate-x-1">
                  ▸
                </span>
              </span>
            </button>
          ) : (
            <p className="retro text-[9px] text-muted-foreground">
              your satchel is empty. add a ware to begin
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

// Square pixel arrow button (D-pad style) with disabled + press states.
function ArrowButton({
  dir,
  disabled,
  onClick,
}: {
  dir: "left" | "right";
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "left" ? "Previous wares" : "Next wares"}
      className="retro grid size-11 place-items-center border-2 border-border bg-secondary text-[12px] text-foreground shadow-[0_3px_0_oklch(0.2_0.03_150)] transition-transform hover:bg-accent active:translate-y-[3px] active:shadow-none disabled:pointer-events-none disabled:opacity-30"
    >
      {dir === "left" ? "◄" : "►"}
    </button>
  );
}
