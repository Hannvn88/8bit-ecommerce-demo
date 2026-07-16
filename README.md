# Wayforé Arcade — Ecommerce Automation Demo

A playable, pixel-art landing page for **Wayforé Studio**. A visitor loots a
fantasy item shop, checks out, and then watches the order fan out through three
back-office systems in real time — inventory **database → fulfilment
spreadsheet → confirmation inbox** — the whole point being to make invisible
ecommerce automation feel tangible (and fun).

Built with **Next.js 16 (App Router, TypeScript), Tailwind v4, Motion
(Framer), and real [8bitcn/ui](https://www.8bitcn.com/) components**. Character
and terrain art are driven by a custom CSS-transform sprite engine.

## Colour theme — why "Hyrule Terminal"

The brief handed the palette choice over, asking for one of 8bitcn's named
themes, kept restrained and cohesive, and explicitly *not* the neon-dark or
pitch-black + red/blue that were rejected before. I went with a **Zelda-inspired
system**: a deep warm-**forest** base (not pitch black, not neon), a single
**Zelda gold** accent that carries every CTA, and warm **parchment** ink.

Reasoning: the hero is a medieval-fantasy RPG world — warriors, grasslands,
caves — so a forest-green + gold + earthy palette echoes that world and ties the
game chrome to the scenery, rather than fighting it. It's restrained (one
accent), distinct from the two rejected attempts, and the dark woodland makes
the pixel art pop while gold reads as "treasure / act here." The automation
payoff deliberately breaks the spell: the spreadsheet and inbox render as clean,
light, real business tools — the contrast *is* the message.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (type-checked)
```

### Going live with n8n

Checkout posts to `/api/checkout`, a **server-side proxy** that keeps the n8n
webhook URL out of the browser. It validates the four fields n8n requires —
`name`, `email`, `phone`, `address` — and returns `400` if any are missing
(so a form without email fails exactly as the live workflow would).

Set the webhook to go live; leave it unset to run in demo mode:

```bash
# .env.local
N8N_WEBHOOK_URL=https://your-n8n-instance/webhook/xxxxxxxx
```

## Structure

```
app/
  page.tsx              # composes the sections inside <ShopProvider>
  api/checkout/route.ts # server proxy -> n8n (with validation + demo mode)
  globals.css           # theme tokens, sprite/keyframe engine, easings
components/
  sections/             # Hero, Shop, ProductCard, Checkout, Automation
  layout/               # Nav, Footer
  pixel/                # Sprite player, PixelImg, CaveMouth, Coin
  ui/8bit/              # 8bitcn components
lib/
  sprites.ts            # sprite-sheet manifest (tightly cropped frames)
  catalog.ts            # 7 wares — potions, weapons, spells (no character refs)
  shop-store.tsx        # cart / inventory / order state (Context + reducer)
  audio.ts              # one-sound-at-a-time throttled SFX bus
public/
  sprites/ items/ props/ tiles/ bg/ audio/   # staged pixel assets
```

## Notes

- **Sprite engine** (`components/pixel/Sprite.tsx`): each character is a
  horizontal strip animated with a single shared `translateX(-100%)` +
  `steps(n)` keyframe — GPU-friendly, scale-independent, and it respects
  `prefers-reduced-motion`. Sheets were cropped to tight frame bounds so the
  characters read large rather than lost in transparent padding.
- **Audio** never stacks: only one SFX plays at a time and a second concurrent
  trigger stays silent, with an extra throttle on top. Toggle in the nav.
- Original art packs live in `8bit website resources/` (excluded from the
  build); everything the app uses is staged under `public/`.
