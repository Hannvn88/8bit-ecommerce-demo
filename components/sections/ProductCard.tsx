"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Card } from "@/components/ui/8bit/card";
import { Button } from "@/components/ui/8bit/button";
import { Sprite } from "@/components/pixel/Sprite";
import { Coin } from "@/components/pixel/Coin";
import { type Product, RARITY_STYLE } from "@/lib/catalog";
import { useShop } from "@/lib/shop-store";
import { playSfx } from "@/lib/audio";

export function ProductCard({ product }: { product: Product }) {
  const { add, inventory } = useShop();
  const stock = inventory[product.id] ?? 0;
  const out = stock <= 0;
  const reduce = useReducedMotion();
  const [flash, setFlash] = useState(0);

  const onAdd = () => {
    if (out) return;
    add(product.id);
    playSfx("pluck");
    setFlash((f) => f + 1);
  };

  const rarity = RARITY_STYLE[product.rarity];
  const glow = product.rarity === "Legendary" || product.rarity === "Epic";

  return (
    <Card
      font="normal"
      className="flex h-[452px] flex-col gap-0! p-0! transition-transform duration-200 hover:-translate-y-1"
    >
      {/* ---- Art well: the ware sits on a grass shelf, lit by rarity ---- */}
      <div className="relative flex h-[172px] items-end justify-center overflow-hidden border-b-4 border-border bg-[radial-gradient(120%_100%_at_50%_18%,oklch(0.31_0.04_155),oklch(0.18_0.02_155))]">
        {glow && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4"
            style={{
              background:
                product.rarity === "Legendary"
                  ? "radial-gradient(58% 80% at 50% 100%, oklch(0.8 0.13 85 / 0.42), transparent 70%)"
                  : "radial-gradient(58% 80% at 50% 100%, oklch(0.72 0.11 300 / 0.34), transparent 70%)",
            }}
          />
        )}
        {/* grass shelf */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-4 opacity-90"
          style={{
            backgroundImage: "url(/props/grass_1_48x16.png)",
            backgroundRepeat: "repeat-x",
            backgroundSize: "auto 100%",
            imageRendering: "pixelated",
          }}
        />
        <div className="relative mb-1">
          <Sprite
            def={product.visual.def}
            state="idle"
            height={product.visual.height}
            style={
              product.visual.hue
                ? { filter: `hue-rotate(${product.visual.hue}deg) saturate(1.25)` }
                : undefined
            }
          />
        </div>
        {/* +1 confirmation on add */}
        {flash > 0 && (
          <motion.span
            key={flash}
            initial={{ opacity: 0, y: 0 }}
            animate={reduce ? { opacity: 0 } : { opacity: [0, 1, 0], y: -30 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="retro pointer-events-none absolute right-3 top-2 text-[10px] text-primary"
          >
            +1
          </motion.span>
        )}
      </div>

      {/* ---- Body: tooltip-style item details ---- */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[15px] font-semibold leading-tight text-foreground">
            {product.name}
          </h3>
          <span
            className={`retro shrink-0 pt-1 text-[7px] uppercase tracking-wider ${rarity.className}`}
          >
            {rarity.label}
          </span>
        </div>
        <p className="font-mono text-xs text-primary/90">{product.stat}</p>
        <p className="text-[13px] leading-snug text-muted-foreground">
          {product.blurb}
        </p>

        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="inline-flex items-center gap-1.5 font-heading text-[13px] text-foreground">
            <Coin size={14} />
            {product.price}
          </span>
          <span
            className={`text-[11px] ${out ? "text-destructive" : "text-muted-foreground"}`}
          >
            {out ? "Sold out" : `${stock} in stock`}
          </span>
        </div>

        <Button
          onClick={onAdd}
          disabled={out}
          aria-label={`Add ${product.name} to satchel`}
          className="mt-1 w-full bg-primary text-primary-foreground disabled:pointer-events-none disabled:opacity-45"
        >
          {out ? "Sold out" : "Add to satchel"}
        </Button>
      </div>
    </Card>
  );
}
