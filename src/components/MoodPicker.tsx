"use client";

import type { Mood } from "@/types";

const labels = ["", "😞", "😐", "🙂", "😄", "🤩"];

interface Props {
  value?: Mood;
  onChange: (v: Mood) => void;
}

export default function MoodPicker({ value, onChange }: Props) {
  return (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((n) => {
        const active = value === n;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n as Mood)}
            className={`flex-1 h-12 rounded-xl text-xl border transition ${
              active
                ? "bg-accent text-black border-accent"
                : "bg-bg-subtle border-bg-subtle text-ink"
            }`}
          >
            {labels[n]}
          </button>
        );
      })}
    </div>
  );
}
