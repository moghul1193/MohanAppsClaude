"use client";

import { Minus, Plus } from "lucide-react";

interface Props {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  decimals?: number;
  suffix?: string;
  label?: string;
}

export default function NumberStepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 9999,
  decimals = 0,
  suffix,
  label
}: Props) {
  const fmt = (n: number) => (decimals > 0 ? n.toFixed(decimals) : String(Math.round(n)));
  const change = (delta: number) => {
    const next = Math.min(max, Math.max(min, +(value + delta).toFixed(2)));
    onChange(next);
  };
  return (
    <div className="space-y-1.5">
      {label && <div className="text-xs uppercase tracking-wide text-ink-dim">{label}</div>}
      <div className="flex items-center gap-2 bg-bg-subtle rounded-2xl p-1.5">
        <button
          type="button"
          onClick={() => change(-step)}
          className="h-12 w-12 rounded-xl bg-bg-card flex items-center justify-center active:bg-bg active:scale-95 transition"
          aria-label="Decrease"
        >
          <Minus size={20} />
        </button>
        <input
          type="number"
          inputMode="decimal"
          value={fmt(value)}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            if (!Number.isNaN(v)) onChange(v);
            else if (e.target.value === "") onChange(0);
          }}
          className="flex-1 bg-transparent text-center text-2xl font-bold tabular-nums outline-none"
        />
        {suffix && <span className="text-sm text-ink-dim mr-1">{suffix}</span>}
        <button
          type="button"
          onClick={() => change(step)}
          className="h-12 w-12 rounded-xl bg-bg-card flex items-center justify-center active:bg-bg active:scale-95 transition"
          aria-label="Increase"
        >
          <Plus size={20} />
        </button>
      </div>
    </div>
  );
}
