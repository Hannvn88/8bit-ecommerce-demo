// Sprite-sheet manifest.
//
// Every character pack ships as horizontal strips where each frame is a square
// whose side == the sheet's pixel height (e.g. Warrior 2 sheets are 150px tall,
// so each frame is 150x150 and the frame count == sheetWidth / 150).
//
// `frame` is that native frame size in pixels. Each state points at a strip file
// plus how many frames it holds and the playback fps. `loop` states cycle forever
// (idle / run); non-loop states play once and fire `onEnd` (attack / hurt / death)
// so the caller can return the character to idle. Frame counts here were measured
// from the actual PNG dimensions in /public/sprites.

export type SpriteState = {
  file: string;
  frames: number;
  fps: number;
  loop?: boolean;
};

export type SpriteDef = {
  dir: string; // public path, no trailing slash
  frameW: number; // native frame width in px (sheets are tightly cropped)
  frameH: number; // native frame height in px
  states: Record<string, SpriteState>;
};

// Medieval Warrior Pack 2 — the LEFT hero in the standoff. 150px frames.
export const warrior2: SpriteDef = {
  dir: "/sprites/warrior2",
  frameW: 34,
  frameH: 41,
  states: {
    idle: { file: "idle.png", frames: 8, fps: 8, loop: true },
    run: { file: "run.png", frames: 8, fps: 12, loop: true },
    attack1: { file: "attack1.png", frames: 4, fps: 12 },
    attack2: { file: "attack2.png", frames: 4, fps: 12 },
    attack3: { file: "attack3.png", frames: 4, fps: 12 },
    attack4: { file: "attack4.png", frames: 4, fps: 12 },
    takeHit: { file: "take-hit.png", frames: 4, fps: 12 },
    death: { file: "death.png", frames: 6, fps: 10 },
    jump: { file: "jump.png", frames: 2, fps: 6, loop: true },
    fall: { file: "fall.png", frames: 2, fps: 6, loop: true },
  },
};

// Medieval Warrior Pack 3 — the RIGHT hero in the standoff. 135px frames.
export const warrior3: SpriteDef = {
  dir: "/sprites/warrior3",
  frameW: 40,
  frameH: 38,
  states: {
    idle: { file: "idle.png", frames: 10, fps: 8, loop: true },
    run: { file: "run.png", frames: 6, fps: 12, loop: true },
    attack1: { file: "attack1.png", frames: 4, fps: 12 },
    attack2: { file: "attack2.png", frames: 4, fps: 12 },
    attack3: { file: "attack3.png", frames: 5, fps: 12 },
    takeHit: { file: "get-hit.png", frames: 3, fps: 12 },
    death: { file: "death.png", frames: 9, fps: 10 },
    jump: { file: "jump.png", frames: 2, fps: 6, loop: true },
    fall: { file: "fall.png", frames: 2, fps: 6, loop: true },
  },
};

// Martial Hero — used in the product carousel / accents. 200px frames.
export const martialHero: SpriteDef = {
  dir: "/sprites/martial-hero",
  frameW: 120,
  frameH: 69,
  states: {
    idle: { file: "idle.png", frames: 8, fps: 8, loop: true },
    run: { file: "run.png", frames: 8, fps: 12, loop: true },
    attack1: { file: "attack1.png", frames: 6, fps: 12 },
    attack2: { file: "attack2.png", frames: 6, fps: 12 },
    takeHit: { file: "take-hit.png", frames: 4, fps: 12 },
    death: { file: "death.png", frames: 6, fps: 10 },
    jump: { file: "jump.png", frames: 2, fps: 6, loop: true },
    fall: { file: "fall.png", frames: 2, fps: 6, loop: true },
  },
};

// Free Samurai — small accent character. 96px frames.
export const samurai: SpriteDef = {
  dir: "/sprites/samurai",
  frameW: 59,
  frameH: 35,
  states: {
    idle: { file: "idle.png", frames: 10, fps: 8, loop: true },
    run: { file: "run.png", frames: 16, fps: 16, loop: true },
    attack1: { file: "attack1.png", frames: 7, fps: 14 },
    takeHit: { file: "hurt.png", frames: 4, fps: 12 },
  },
};

// Free Ninja (yellow) — courier mascot for the automation section. 128px frames.
export const ninja: SpriteDef = {
  dir: "/sprites/ninja",
  frameW: 117,
  frameH: 48,
  states: {
    idle: { file: "idle.png", frames: 8, fps: 8, loop: true },
    run: { file: "walk.png", frames: 10, fps: 12, loop: true },
    attack1: { file: "attack.png", frames: 20, fps: 18 },
    takeHit: { file: "hit.png", frames: 4, fps: 12 },
    death: { file: "death.png", frames: 14, fps: 12 },
  },
};

export const SPRITES = { warrior2, warrior3, martialHero, samurai, ninja };
