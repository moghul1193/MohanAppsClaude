"use client";

import type { Mood } from "@/types";

interface Props {
  value?: Mood;
  onChange: (v: Mood) => void;
}

export default function EnergyPicker({ value, onChange }: Props) {
  return (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((n) => {
        const active = value === n;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n as Mood)}
            className={`flex-1 h-12 rounded-xl font-semibold text-base border transition ${
              active
                ? "bg-accent text-black border-accent"
                : "bg-bg-subtle border-bg-subtle text-ink"
            }`}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}
