import type { SpriteDef } from "@/lib/sprites";

// ---- Item icon sprite defs (animated stall art, 8-frame loops) ----
// These reuse the same Sprite engine as the characters — every ware on the
// shelf is genuinely animated, not a static PNG.
export const itemPotion: SpriteDef = {
  dir: "/items",
  frameW: 32,
  frameH: 32,
  states: { idle: { file: "potion.png", frames: 8, fps: 6, loop: true } },
};
export const itemSword: SpriteDef = {
  dir: "/items",
  frameW: 32,
  frameH: 32,
  states: { idle: { file: "sword.png", frames: 8, fps: 6, loop: true } },
};
export const itemBow: SpriteDef = {
  dir: "/items",
  frameW: 32,
  frameH: 32,
  states: { idle: { file: "bow.png", frames: 8, fps: 6, loop: true } },
};
export const itemFire: SpriteDef = {
  dir: "/items",
  frameW: 32,
  frameH: 32,
  states: { idle: { file: "fire.png", frames: 8, fps: 12, loop: true } },
};
export const itemFrost: SpriteDef = {
  dir: "/items",
  frameW: 32,
  frameH: 32,
  states: { idle: { file: "frost.png", frames: 8, fps: 12, loop: true } },
};
export const itemChalice: SpriteDef = {
  dir: "/items",
  frameW: 64,
  frameH: 64,
  states: { idle: { file: "chalice.png", frames: 8, fps: 8, loop: true } },
};

export type Rarity = "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary";

export type Product = {
  id: string;
  name: string;
  blurb: string; // one-line flavor text
  stat: string; // RPG stat line shown like an item tooltip
  price: number; // in gold coins
  rarity: Rarity;
  stock: number; // starting inventory level
  visual: {
    def: SpriteDef;
    height: number; // rendered px inside the card art well
    hue?: number; // optional CSS hue-rotate (deg) to recolor a shared icon
  };
};

// Seven wares — strictly equipment, spells and potions. No character names or
// class titles anywhere in the catalog.
// Health Potion starts at 30 so the automation can show "30 -> 29" per the brief.
export const CATALOG: Product[] = [
  {
    id: "health-potion",
    name: "Health Potion",
    blurb: "A crimson brew that knits wounds shut mid-fight.",
    stat: "+50 HP",
    price: 12,
    rarity: "Common",
    stock: 30,
    visual: { def: itemPotion, height: 76, hue: 150 }, // blue icon → red
  },
  {
    id: "mana-potion",
    name: "Mana Potion",
    blurb: "Azure distillate. Tops the spell reserves back up.",
    stat: "+40 MP",
    price: 15,
    rarity: "Common",
    stock: 26,
    visual: { def: itemPotion, height: 76 },
  },
  {
    id: "iron-sword",
    name: "Iron Sword",
    blurb: "Folded steel, balanced and honest. Nothing fancy.",
    stat: "+18 ATK",
    price: 120,
    rarity: "Rare",
    stock: 8,
    visual: { def: itemSword, height: 78 },
  },
  {
    id: "oak-longbow",
    name: "Oak Longbow",
    blurb: "Seasoned limbs, a draw as quiet as first snow.",
    stat: "+15 ATK",
    price: 90,
    rarity: "Uncommon",
    stock: 12,
    visual: { def: itemBow, height: 78 },
  },
  {
    id: "fire-spell",
    name: "Fire Spell",
    blurb: "Catches fast, burns hot, asks no questions.",
    stat: "24 fire dmg",
    price: 140,
    rarity: "Rare",
    stock: 6,
    visual: { def: itemFire, height: 84 },
  },
  {
    id: "frost-spell",
    name: "Frost Spell",
    blurb: "Cold enough to slow anything that still breathes.",
    stat: "18 dmg · slow",
    price: 160,
    rarity: "Epic",
    stock: 4,
    visual: { def: itemFrost, height: 84 },
  },
  {
    id: "crystal-chalice",
    name: "Crystal Chalice",
    blurb: "Sip once. Cheat death once. Choose the moment well.",
    stat: "Revive ×1",
    price: 300,
    rarity: "Legendary",
    stock: 3,
    visual: { def: itemChalice, height: 104 },
  },
];

export const CATALOG_BY_ID: Record<string, Product> = Object.fromEntries(
  CATALOG.map((p) => [p.id, p]),
);

// Rarity → accent hue used only as a small, meaningful tag (RPG rarity coding).
// Gold stays THE brand accent everywhere; these are muted supporting tints.
export const RARITY_STYLE: Record<Rarity, { label: string; className: string }> =
  {
    Common: { label: "Common", className: "text-muted-foreground" },
    Uncommon: { label: "Uncommon", className: "text-[oklch(0.72_0.12_150)]" },
    Rare: { label: "Rare", className: "text-[oklch(0.7_0.1_220)]" },
    Epic: { label: "Epic", className: "text-[oklch(0.72_0.11_300)]" },
    Legendary: { label: "Legendary", className: "text-primary" },
  };
