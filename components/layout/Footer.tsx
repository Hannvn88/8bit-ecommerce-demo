"use client";

import { Sprite } from "@/components/pixel/Sprite";
import { samurai } from "@/lib/sprites";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t-4 border-border/60 bg-[oklch(0.18_0.022_156)]">
      {/* grassy ground strip with a lone idle sentinel */}
      <div className="relative mx-auto flex h-28 w-full max-w-[1500px] items-end px-6 sm:px-10">
        <div className="absolute bottom-[26px] left-8 origin-bottom sm:left-16">
          <Sprite def={samurai} state="idle" height={92} />
        </div>
        <div
          className="absolute inset-x-0 bottom-0"
          style={{
            height: 26,
            backgroundImage: "url(/props/grass_1_48x16.png)",
            backgroundRepeat: "repeat-x",
            backgroundSize: "auto 100%",
            imageRendering: "pixelated",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[14px]"
          style={{ backgroundColor: "oklch(0.3 0.045 55)" }}
        />
      </div>

      <div className="mx-auto grid w-full max-w-[1500px] gap-8 px-6 py-12 sm:grid-cols-[1.4fr_1fr_1fr] sm:px-10">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center bg-primary text-primary-foreground">
              <span className="retro text-[11px]">W</span>
            </span>
            <span className="retro text-[13px] text-foreground">Wayforé Studio</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            We build the boring, invisible automations that run your storefront,
            then dress the demo up as an arcade so you actually enjoy the tour.
          </p>
        </div>

        <div>
          <p className="retro mb-3 text-[8px] uppercase tracking-wider text-primary">
            Explore
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {[
              { label: "The shop", id: "shop" },
              { label: "Checkout", id: "checkout" },
              { label: "The automation", id: "automation" },
            ].map((l) => (
              <li key={l.id}>
                <button
                  onClick={() =>
                    document
                      .getElementById(l.id)
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="transition-colors hover:text-foreground"
                >
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="retro mb-3 text-[8px] uppercase tracking-wider text-primary">
            Built with
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Next.js + Tailwind</li>
            <li>8bitcn/ui components</li>
            <li>n8n workflow automation</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/50">
        <div className="mx-auto flex w-full max-w-[1500px] flex-col items-center justify-between gap-2 px-6 py-5 text-[11px] text-muted-foreground sm:flex-row sm:px-10">
          <span className="retro text-[8px] uppercase tracking-wider">
            © {new Date().getFullYear()} Wayforé Studio
          </span>
          <span>A playable ecommerce-automation demo. No ravens were harmed.</span>
        </div>
      </div>
    </footer>
  );
}
