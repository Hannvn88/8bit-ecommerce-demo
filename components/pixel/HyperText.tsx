"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

// Glyph pool for the scramble. Kept to characters Press Start 2P renders at the
// same advance width, so the heading never reflows mid-shuffle.
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+<>?@";

/**
 * HyperText — scramble/shuffle text that resolves left to right on mount.
 *
 * State *rests* on the real text rather than on scrambled output, so if the
 * effect never runs (reduced motion, no JS, a headless/backgrounded render) the
 * heading still reads correctly instead of shipping gibberish. Math.random is
 * only ever called inside the effect, so SSR and first client render match.
 */
export function HyperText({
  text,
  className,
  startDelay = 0,
  tickMs = 38,
  revealPerTick = 1 / 3,
}: {
  text: string;
  className?: string;
  /** ms to wait before scrambling — lets multiple lines cascade. */
  startDelay?: number;
  tickMs?: number;
  /** characters locked in per tick; < 1 means each char shuffles a few times. */
  revealPerTick?: number;
}) {
  const [display, setDisplay] = useState(text);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    let revealed = 0;
    let interval: ReturnType<typeof setInterval> | undefined;

    const start = setTimeout(() => {
      interval = setInterval(() => {
        if (revealed >= text.length) {
          if (interval) clearInterval(interval);
          setDisplay(text);
          return;
        }
        setDisplay(
          text
            .split("")
            .map((ch, i) => {
              if (ch === " ") return " ";
              if (i < Math.floor(revealed)) return ch;
              return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            })
            .join(""),
        );
        revealed += revealPerTick;
      }, tickMs);
    }, startDelay);

    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
    };
  }, [text, reduce, startDelay, tickMs, revealPerTick]);

  return (
    <span className={className}>
      {/* Real text for assistive tech; the shuffling copy is decorative. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden>{display}</span>
    </span>
  );
}
