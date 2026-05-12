"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/Card";
import CalendarHeatmap from "@/components/CalendarHeatmap";
import { useApp } from "@/context/AppContext";
import { fmtDate } from "@/utils/dateHelpers";

export default function LogHistoryPage() {
  const { data } = useApp();
  const [q, setQ] = useState("");

  const intensity: Record<string, number> = useMemo(() => {
    const out: Record<string, number> = {};
    for (const d of Object.values(data.dailyLogs)) {
      // intensity = filled fields proportion
      let score = 0;
      const fields = [d.mood, d.energy, d.sleepHours, d.bodyWeightKg, d.notes, d.photoIds?.length, d.workoutSessionId];
      for (const f of fields) {
        if (Array.isArray(f) ? f.length > 0 : f !== undefined && f !== "" && f !== 0) score++;
      }
      out[d.date] = Math.min(1, score / 4);
    }
    return out;
  }, [data.dailyLogs]);

  const list = useMemo(() => {
    const arr = Object.values(data.dailyLogs).sort((a, b) => b.date.localeCompare(a.date));
    const ql = q.trim().toLowerCase();
    if (!ql) return arr;
    return arr.filter((l) => (l.notes ?? "").toLowerCase().includes(ql) || l.date.includes(ql));
  }, [data.dailyLogs, q]);

  return (
    <>
      <AppHeader title="Daily Log History" back />
      <div className="p-4 space-y-4">
        <Card>
          <div className="text-xs uppercase tracking-wide text-ink-dim mb-2">Last 12 weeks</div>
          <CalendarHeatmap values={intensity} />
        </Card>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-dim" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search notes or YYYY-MM-DD…"
            className="w-full bg-bg-subtle rounded-xl pl-9 pr-9 py-2.5 outline-none"
          />
          {q && (
            <button
              onClick={() => setQ("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-dim"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {list.length === 0 ? (
          <p className="text-center py-12 text-ink-dim text-sm">No entries yet.</p>
        ) : (
          <ul className="space-y-2">
            {list.map((l) => (
              <li key={l.date}>
                <Link
                  href={`/log?date=${l.date}`}
                  className="block bg-bg-card rounded-2xl border border-bg-subtle p-3 active:bg-bg-subtle"
                >
                  <div className="flex items-baseline justify-between">
                    <div className="font-semibold text-sm">{fmtDate(l.date)}</div>
                    <div className="text-[11px] text-ink-faint flex gap-2">
                      {l.bodyWeightKg ? <span>{l.bodyWeightKg}kg</span> : null}
                      {l.sleepHours ? <span>{l.sleepHours}h</span> : null}
                      {l.workoutSessionId ? <span className="text-accent">✓</span> : null}
                    </div>
                  </div>
                  {l.notes && <p className="text-xs text-ink-dim line-clamp-2 mt-1">{l.notes}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
