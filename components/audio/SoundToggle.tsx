"use client";

import { useSyncExternalStore } from "react";
import { audioBus } from "@/lib/audio";

// Mute/unmute toggle wired to the shared audio bus. Persists via the bus.
export function SoundToggle() {
  const muted = useSyncExternalStore(
    (cb) => audioBus.subscribe(cb),
    () => audioBus.isMuted(),
    () => false, // server: assume audible; client reconciles from localStorage
  );
  return (
    <button
      type="button"
      onClick={() => audioBus.toggleMuted()}
      aria-pressed={muted}
      aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
      title={muted ? "Sound off" : "Sound on"}
      className="retro flex items-center gap-2 border-2 border-border bg-secondary px-2.5 py-2 text-[8px] uppercase tracking-wider text-foreground transition-transform hover:bg-accent active:translate-y-0.5"
    >
      <span
        className={`inline-block size-2 ${muted ? "bg-transparent ring-1 ring-muted-foreground" : "bg-primary"}`}
      />
      <span className="hidden sm:inline">{muted ? "Muted" : "SFX"}</span>
    </button>
  );
}
