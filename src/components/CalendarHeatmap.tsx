"use client";

import { rangeOfDays, todayISO } from "@/utils/dateHelpers";

interface Props {
  values: Record<string, number>; // date -> intensity 0..1
  weeks?: number;
}

export default function CalendarHeatmap({ values, weeks = 12 }: Props) {
  const totalDays = weeks * 7;
  // align to most recent Sunday
  const today = new Date();
  const dow = today.getDay();
  const trailing = 6 - dow; // days remaining in current week
  const endISO = (() => {
    const d = new Date(today);
    d.setDate(d.getDate() + trailing);
    return d.toISOString().slice(0, 10);
  })();
  const days = rangeOfDays(endISO, totalDays);
  // chunk into weeks of 7 (columns); first index = oldest
  const cols: string[][] = [];
  for (let i = 0; i < weeks; i++) {
    cols.push(days.slice(i * 7, i * 7 + 7));
  }
  const today_ = todayISO();

  function colorFor(intensity: number, isFuture: boolean): string {
    if (isFuture) return "bg-bg-subtle/40";
    if (intensity <= 0) return "bg-bg-subtle";
    if (intensity < 0.34) return "bg-accent/30";
    if (intensity < 0.67) return "bg-accent/60";
    return "bg-accent";
  }

  return (
    <div className="flex gap-1 overflow-x-auto no-scrollbar">
      {cols.map((week, i) => (
        <div key={i} className="flex flex-col gap-1">
          {week.map((d) => {
            const isFuture = d > today_;
            const v = values[d] ?? 0;
            return (
              <div
                key={d}
                title={`${d}: ${Math.round(v * 100)}%`}
                className={`w-3 h-3 rounded-sm ${colorFor(v, isFuture)} ${d === today_ ? "ring-1 ring-accent" : ""}`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
