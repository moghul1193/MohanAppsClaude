"use client";

import { Droplet, Minus, Plus } from "lucide-react";

interface Props {
  ml: number;
  targetMl: number;
  onChange: (ml: number) => void;
  step?: number;
}

export default function WaterTracker({ ml, targetMl, onChange, step = 250 }: Props) {
  const pct = targetMl > 0 ? Math.min(100, Math.round((ml / targetMl) * 100)) : 0;
  const cups = Math.ceil(targetMl / step);
  const filled = Math.round(ml / step);
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between text-sm">
        <span className="flex items-center gap-1.5 text-ink-dim">
          <Droplet size={14} className="text-accent-info" /> Water
        </span>
        <span className="font-semibold tabular-nums">
          {ml} <span className="text-ink-dim font-normal">/ {targetMl} ml</span>
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, ml - step))}
          className="h-10 w-10 rounded-xl bg-bg-subtle active:scale-95"
          aria-label="Remove glass"
        >
          <Minus size={18} className="mx-auto" />
        </button>
        <div className="flex-1 flex gap-1.5 flex-wrap">
          {Array.from({ length: cups }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onChange((i + 1) * step)}
              className={`h-8 w-6 rounded-md border ${
                i < filled ? "bg-accent-info border-accent-info" : "bg-bg-subtle border-bg-subtle"
              }`}
              aria-label={`Set water to ${(i + 1) * step}ml`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => onChange(ml + step)}
          className="h-10 w-10 rounded-xl bg-accent-info text-black active:scale-95"
          aria-label="Add glass"
        >
          <Plus size={18} className="mx-auto" />
        </button>
      </div>
      <div className="h-1.5 bg-bg-subtle rounded-full overflow-hidden">
        <div className="h-full bg-accent-info" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
