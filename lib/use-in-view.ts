"use client";

import { useEffect, useRef, useState } from "react";

// Fires once when the element scrolls into view. Uses IntersectionObserver
// (driven by scroll position, not requestAnimationFrame) so it still triggers
// in backgrounded/headless renderers where rAF-based animations are frozen.
export function useInView<T extends Element>(amount = 0.25) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: amount },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [amount]);
  return [ref, inView] as const;
}
