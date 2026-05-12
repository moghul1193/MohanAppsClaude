"use client";

import { Pause, Play, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Props {
  seconds: number;
  onDone?: () => void;
  onCancel?: () => void;
}

function fmt(t: number) {
  const m = Math.floor(t / 60).toString().padStart(1, "0");
  const s = Math.floor(t % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function RestTimer({ seconds, onDone, onCancel }: Props) {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(true);
  const startedAt = useRef<number>(Date.now());
  const baseRemaining = useRef<number>(seconds);
  const firedRef = useRef(false);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const elapsed = (Date.now() - startedAt.current) / 1000;
      const r = Math.max(0, baseRemaining.current - elapsed);
      setRemaining(r);
      if (r <= 0 && !firedRef.current) {
        firedRef.current = true;
        try {
          if (typeof navigator !== "undefined" && "vibrate" in navigator) {
            navigator.vibrate?.([300, 120, 300]);
          }
        } catch {
          /* ignore */
        }
        onDone?.();
      }
    };
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [running, onDone]);

  function toggle() {
    if (running) {
      baseRemaining.current = remaining;
      setRunning(false);
    } else {
      startedAt.current = Date.now();
      firedRef.current = false;
      setRunning(true);
    }
  }

  function reset() {
    startedAt.current = Date.now();
    baseRemaining.current = seconds;
    firedRef.current = false;
    setRemaining(seconds);
    setRunning(true);
  }

  const pct = seconds > 0 ? Math.max(0, Math.min(100, (remaining / seconds) * 100)) : 0;
  const done = remaining <= 0;

  return (
    <div
      className={`rounded-2xl p-4 border ${
        done ? "bg-accent/10 border-accent" : "bg-bg-card border-bg-subtle"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs uppercase tracking-wide text-ink-dim">
          {done ? "Rest complete" : "Rest"}
        </div>
        <div className="flex gap-1">
          <button onClick={toggle} className="p-2 rounded-lg active:bg-bg-subtle" aria-label={running ? "Pause" : "Resume"}>
            {running ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button onClick={reset} className="p-2 rounded-lg active:bg-bg-subtle" aria-label="Reset">
            <RotateCcw size={18} />
          </button>
          {onCancel && (
            <button onClick={onCancel} className="p-2 rounded-lg active:bg-bg-subtle" aria-label="Cancel">
              <X size={18} />
            </button>
          )}
        </div>
      </div>
      <div className="text-4xl font-bold tabular-nums tracking-tight text-center mb-2">
        {fmt(remaining)}
      </div>
      <div className="h-1.5 bg-bg-subtle rounded-full overflow-hidden">
        <div
          className={`h-full ${done ? "bg-accent" : "bg-accent-info"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
