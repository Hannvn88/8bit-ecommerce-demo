# Wayforé Studio — Ecommerce Automation Portfolio Demo

Next.js (TypeScript, Tailwind), Framer Motion, NES.css → **replace with 8bitcn.com components** (see below). Main file: `app/page.tsx`.

Full chain: Product grid → Cart/checkout → Auto-scroll animation → Database terminal → Excel sheet → Gmail inbox.

## Setup — run these first, before touching any code

```
npx skills add emilkowalski/skill
npx skills add https://github.com/pbakaus/impeccable --skill impeccable
npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"
```

These three are not optional extras — use them actively throughout this build, not just once:
- **`impeccable`** — run `/impeccable init` first to establish design context, then reach for `/impeccable audit`, `/impeccable polish`, `/impeccable critique` on each section as you finish it (see Color Palette, section 2).
- **`emil-design-eng`** — use for every animated/motion element: the character sprite loops, the carousel slide transition, the automation-flow connectors between Database/Spreadsheet/Inbox, the terminal typing effect. Follow it up with `review-animations` once a section's motion is built.
- **`design-taste-frontend`** — use to keep the overall aesthetic cohesive and avoid generic/AI-slop defaults, especially on the hero and product cards.

---

## 1. UI Component Library — 8bitcn.com

The current build does NOT use 8bitcn.com — it uses a generic "colorful themed" UI instead. This is the #1 fix. Pull actual components from https://www.8bitcn.com/ (a real shadcn/ui-based retro component library — buttons, cards, inputs, badges, all with authentic pixel-bordered, hard-shadow 8-bit styling). Do not approximate the look with custom CSS — install and use the real components.

## 2. Color Palette — YOUR CALL

Han tried picking a palette twice (neon-dark, then pitch-black + red/blue) and wasn't happy with either. He's explicitly handing this decision to you: pick one of 8bitcn.com's actual named themes (default, sega, gameboy, atari, nintendo, arcade, neo geo, soft pop, pacman, vhs, cassette, rusty byte, zelda) and justify the pick briefly before building. Run `/impeccable init` and `/impeccable craft` (or equivalent Taste/Impeccable commands) to reason through this properly rather than guessing — that's what those skills are for. Whatever you land on, keep it restrained and cohesive rather than throwing multiple accent colors at it.

## 3. Hero Section

- Background must match the exact reference image Han provided: a floating-island/cave pixel-art scene with trees, platforms, and cave mouths (NOT the mountain/sky gradient currently in place). Ask Han for the reference file if it's not already in the project folder.
- Two Medieval Warriors (Pack 2 left, Pack 3 right) must be **large and prominent**, clearly facing each other in a standoff pose — not small background decoration. This was fixed once and regressed; don't let it regress again.
- Left-aligned heading + subtext + CTA button, per original layout.

## 4. Sound Effects

- Currently firing too often and overlapping ("ting ting ting"). Reduce frequency overall.
- **Only one sound plays at a time.** If two events would trigger sounds simultaneously, the second stays silent — never stack/overlap audio.
- Use `emil-design-eng` for the timing/easing on any accompanying visual feedback (button press states, etc.) so it's not just the audio that feels considered.

## 5. Product Carousel

- Must show **2–3 products at a time** in a sliding/paginated panel — NOT one continuous horizontal scroll of all 7 items.
- Prev/next arrow navigation pages through the full catalog.

## 6. Checkout Form

- **Must include an Email field.** This isn't cosmetic — the live n8n workflow validates `email` as one of four required fields (name, email, phone, address). A checkout form without it will make every real order fail validation and get rejected with a 400 error once wired to `/api/checkout`.

## 7. Automation Output Section — Scroll Sequence

This is a longer scrolling page section, not a compressed horizontal row. Sequence:

1. **Database** shown first, left side, large — inventory levels visibly decrement live as the order processes (e.g. "Health Potion 30 → 29").
2. Scroll further down: **Spreadsheet** appears bottom-right — normal Excel/Google Sheets styling, no retro treatment. A motion/animation connector transitions from Database to Spreadsheet once the database finishes updating.
3. Continue scrolling: **Inbox** appears — normal Gmail styling, no retro treatment. Another motion/animation connector transitions from Spreadsheet to Inbox once the spreadsheet updates.
4. Include a visible connector (animated line/logo) between each stage — this was missing or too subtle before. Make sure it's actually there this time. Use `emil-design-eng` for the connector motion itself — easing and duration should feel intentional, not a generic linear tween.
5. No stray decorative sprites near the Excel/Inbox panels — those two stay clean and non-retro throughout.

## 8. Character Animations

All animated characters (warriors, samurai, martial hero) should cycle through multiple animation states — idle, run, attack, take-hit, etc. — not loop a single animation. The asset packs already include Attack1–4, Idle, Run, Jump, Take Hit, Death frames; use them contextually (e.g. attack animation fires on checkout submit, idle/run in the hero and carousel). Use `emil-design-eng` for the transition timing between states so switches don't feel like an abrupt frame-swap.

## 9. Character Size

All animated characters across the site are currently too small. Size them up — they should read as a real visual presence, not background clutter.

---

## Asset Locations

All zip files (Medieval Warrior Pack 2 & 3, Martial Hero, FREE Samurai, Pixelart Grasslands, sound files) were handed off in the first Claude Code session — confirm they're still in the project folder before starting. If missing, ask Han to re-upload.

## Notes

- All code must include explanatory comments throughout (Han's standing preference).
- Dev server: `http://localhost:3000`.
- Checkout submits to `/api/checkout` (server-side proxy route to n8n — already built, hides the webhook URL from browser dev tools).
