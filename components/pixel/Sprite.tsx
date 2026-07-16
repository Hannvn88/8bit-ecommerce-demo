"use client";

import { CSSProperties } from "react";
import type { SpriteDef } from "@/lib/sprites";

/**
 * Sprite — plays one state of a horizontal sprite-strip.
 *
 * Technique: the container is exactly one frame wide and `overflow: hidden`.
 * Inside it sits a strip element `frames` frames wide, and we animate
 * `transform: translateX(-100%)` (== the strip's own full width) with a
 * `steps(frames)` timing function. That lands the window on frame 0, 1, ...,
 * frames-1 and then loops — the classic sprite technique, but transform-based
 * so it runs on the GPU / compositor rather than repainting a background.
 *
 * One shared `@keyframes spritePlay` (in globals.css) drives every sprite on the
 * page regardless of size or frame count, because -100% is relative to each
 * strip's own width. Non-looping states fire `onEnd(state)` via `onAnimationEnd`
 * so the caller can return the character to idle after an attack/hit.
 *
 * `key={state}` on the strip forces a remount on state change so the animation
 * restarts cleanly from frame 0 instead of resuming mid-cycle.
 */
export function Sprite({
  def,
  state,
  height,
  flip = false,
  className,
  style,
  onEnd,
}: {
  def: SpriteDef;
  state: string;
  /** Rendered on-screen height in px. Width is equal (frames are square). */
  height: number;
  /** Mirror horizontally — used to make the two heroes face each other. */
  flip?: boolean;
  className?: string;
  style?: CSSProperties;
  onEnd?: (state: string) => void;
}) {
  const st = def.states[state] ?? Object.values(def.states)[0];
  const scale = height / def.frameH; // size by the target on-screen height
  const frameW = def.frameW * scale; // one rendered frame width
  const frameH = height; // == def.frameH * scale
  const stripW = frameW * st.frames; // full strip width on screen
  const duration = st.frames / st.fps;
  const loop = st.loop ?? false;

  const strip: CSSProperties = {
    width: stripW,
    height: frameH,
    backgroundImage: `url(${def.dir}/${st.file})`,
    backgroundSize: `${stripW}px ${frameH}px`,
    backgroundRepeat: "no-repeat",
    imageRendering: "pixelated",
    animationName: "spritePlay",
    animationDuration: `${duration}s`,
    animationTimingFunction: `steps(${st.frames})`,
    animationIterationCount: loop ? "infinite" : 1,
    animationFillMode: "forwards",
    willChange: "transform",
  };

  return (
    <div
      className={className}
      aria-hidden
      style={{
        width: frameW,
        height: frameH,
        overflow: "hidden",
        // Mirror the whole frame so the sprite faces the other way. The inner
        // animation still steps correctly inside the flipped coordinate space.
        transform: flip ? "scaleX(-1)" : undefined,
        ...style,
      }}
    >
      <div
        key={state}
        className="sprite-play"
        style={strip}
        onAnimationEnd={() => {
          if (!loop) onEnd?.(state);
        }}
      />
    </div>
  );
}
