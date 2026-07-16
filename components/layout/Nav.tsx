"use client";

import { useShop } from "@/lib/shop-store";
import { SoundToggle } from "@/components/audio/SoundToggle";
import { playSfx } from "@/lib/audio";

function goTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export function Nav() {
  const { cartCount } = useShop();
  return (
    <header
      className="sticky top-0 z-[var(--z-sticky)] w-full border-b-2 border-border/70 bg-[oklch(0.2_0.024_156_/_0.86)] backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 w-full max-w-[1500px] items-center justify-between px-5 sm:px-8">
        {/* Wordmark */}
        <button
          onClick={() => goTo("top")}
          className="flex items-center gap-2.5"
          aria-label="Wayforé Arcade, back to top"
        >
          <span className="grid size-7 place-items-center bg-primary text-primary-foreground shadow-[0_3px_0_oklch(0.55_0.11_80)]">
            <span className="retro text-[11px]">W</span>
          </span>
          <span className="retro text-[12px] tracking-wide text-foreground">
            Wayforé
          </span>
          <span className="retro hidden text-[7px] uppercase tracking-[0.2em] text-primary sm:inline">
            Arcade
          </span>
        </button>

        {/* Center nav links */}
        <nav className="hidden items-center gap-7 md:flex">
          {[
            { label: "Shop", id: "shop" },
            { label: "Checkout", id: "checkout" },
            { label: "Automation", id: "automation" },
          ].map((l) => (
            <button
              key={l.id}
              onClick={() => goTo(l.id)}
              className="retro text-[9px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </button>
          ))}
        </nav>

        {/* Right cluster */}
        <div className="flex items-center gap-2.5">
          <SoundToggle />
          <button
            onClick={() => {
              playSfx("pluck");
              goTo("checkout");
            }}
            aria-label={`Satchel, ${cartCount} item${cartCount === 1 ? "" : "s"}`}
            className="retro relative flex items-center gap-2 border-2 border-primary/50 bg-secondary px-3 py-2 text-[8px] uppercase tracking-wider text-foreground transition-transform hover:bg-accent active:translate-y-0.5"
          >
            <span className="hidden sm:inline">Satchel</span>
            <span aria-hidden>▮</span>
            {cartCount > 0 && (
              <span className="grid min-w-4 place-items-center bg-primary px-1 text-[8px] text-primary-foreground">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
