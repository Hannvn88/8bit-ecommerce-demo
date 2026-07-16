// Tiny audio bus for the arcade SFX.
//
// Rules (from the brief): sounds must never stack/overlap — if two *different*
// events fire at once the second stays silent — and overall frequency stays low.
//
// Important gotcha this encodes: the source files carry long silent tails
// (pluck.mp3 is 5.1s, success.mp3 is 29.7s — almost all dead air). An earlier
// version gated on the element's `ended` event, which meant one carousel click
// muted every following click for ~5s. So each sound is capped to its audible
// window: we pause it after HOLD_MS, which both stops the dead air and releases
// the one-at-a-time gate. Re-triggering the *same* sound just restarts it — a
// single element can't overlap itself — so every click makes a noise.

type SfxName = "pluck" | "success";

const SOURCES: Record<SfxName, string> = {
  pluck: "/audio/pluck.mp3",
  success: "/audio/success.mp3",
};

// Audible length of each clip; everything after this is silence in the source.
const HOLD_MS: Record<SfxName, number> = { pluck: 500, success: 2500 };
const VOLUME: Record<SfxName, number> = { pluck: 0.35, success: 0.5 };

// Just enough to stop a mash from machine-gunning; short enough that normal
// clicking always sounds.
const MIN_GAP_MS = 60;

class AudioBus {
  private elements = new Map<SfxName, HTMLAudioElement>();
  private playing: HTMLAudioElement | null = null;
  private stopTimer: ReturnType<typeof setTimeout> | null = null;
  private lastPlayAt = 0;
  private muted = false;
  private listeners = new Set<() => void>();

  constructor() {
    if (typeof window !== "undefined") {
      this.muted = window.localStorage.getItem("wf-muted") === "1";
    }
  }

  private el(name: SfxName): HTMLAudioElement {
    let a = this.elements.get(name);
    if (!a) {
      a = new Audio(SOURCES[name]);
      a.preload = "auto";
      a.volume = VOLUME[name];
      this.elements.set(name, a);
    }
    return a;
  }

  /** Halt whatever is sounding and clear the gate. */
  private halt() {
    if (this.stopTimer) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    if (this.playing) {
      this.playing.pause();
      this.playing = null;
    }
  }

  play(name: SfxName) {
    if (this.muted || typeof window === "undefined") return;
    const now = performance.now();
    const a = this.el(name);

    // A different sound is still audible → this one stays silent (never stack).
    // The same sound re-triggered falls through and restarts below.
    if (this.playing && this.playing !== a) return;
    if (now - this.lastPlayAt < MIN_GAP_MS) return;

    this.halt();
    try {
      a.currentTime = 0;
    } catch {
      /* not loaded yet — play() will still start from 0 */
    }
    a.volume = VOLUME[name];
    this.playing = a;
    this.lastPlayAt = now;
    // May reject before a user gesture; that's fine, stay silent.
    a.play().catch(() => {
      if (this.playing === a) this.playing = null;
    });

    this.stopTimer = setTimeout(() => {
      a.pause();
      try {
        a.currentTime = 0;
      } catch {
        /* ignore */
      }
      if (this.playing === a) this.playing = null;
      this.stopTimer = null;
    }, HOLD_MS[name]);
  }

  isMuted() {
    return this.muted;
  }

  setMuted(next: boolean) {
    this.muted = next;
    if (typeof window !== "undefined") {
      window.localStorage.setItem("wf-muted", next ? "1" : "0");
    }
    if (next) this.halt();
    this.listeners.forEach((l) => l());
  }

  toggleMuted() {
    this.setMuted(!this.muted);
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}

// Single shared instance.
export const audioBus = new AudioBus();

export function playSfx(name: SfxName) {
  audioBus.play(name);
}
