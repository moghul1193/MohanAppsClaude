"use client";

import { useMemo, useState } from "react";
import { Trash2, X } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/Card";
import { useApp } from "@/context/AppContext";
import { fmtDate } from "@/utils/dateHelpers";
import { totalVolumeForSession } from "@/utils/prCalculator";
import BottomSheet from "@/components/BottomSheet";
import type { Session } from "@/types";

export default function WorkoutHistoryPage() {
  const { data, deleteSession } = useApp();
  const [filterId, setFilterId] = useState<string | null>(null);
  const [open, setOpen] = useState<Session | null>(null);

  const exerciseLookup = useMemo(() => {
    const m = new Map<string, string>();
    for (const d of data.plan) for (const ex of d.exercises) m.set(ex.id, ex.name);
    return m;
  }, [data.plan]);

  const sorted = [...data.sessions].sort((a, b) => b.date.localeCompare(a.date));
  const filtered = filterId
    ? sorted.filter((s) => s.exercises.some((e) => e.exerciseId === filterId))
    : sorted;

  return (
    <>
      <AppHeader title="Workout History" subtitle={`${data.sessions.length} sessions`} back />
      <div className="p-4 space-y-3">
        {filterId && (
          <div className="flex items-center justify-between bg-accent-info/10 border border-accent-info/30 rounded-xl px-3 py-2 text-xs">
            <span>Filtered by {exerciseLookup.get(filterId) ?? filterId}</span>
            <button onClick={() => setFilterId(null)} className="text-accent-info p-1" aria-label="Clear">
              <X size={14} />
            </button>
          </div>
        )}

        {filtered.length === 0 ? (
          <p className="text-center py-12 text-ink-dim text-sm">No sessions yet.</p>
        ) : (
          <ul className="space-y-2">
            {filtered.map((s) => {
              const day = data.plan.find((p) => p.dayNumber === s.dayNumber);
              const setsCompleted = s.exercises.reduce(
                (sum, e) => sum + e.sets.filter((st) => st.completed).length,
                0
              );
              return (
                <li key={s.id}>
                  <button
                    onClick={() => setOpen(s)}
                    className="w-full text-left bg-bg-card rounded-2xl border border-bg-subtle p-3 active:bg-bg-subtle"
                  >
                    <div className="flex items-baseline justify-between">
                      <div className="font-semibold">
                        Day {s.dayNumber} {day?.name && `· ${day.name}`}
                      </div>
                      <div className="text-xs text-ink-dim tabular-nums">{fmtDate(s.date.slice(0, 10))}</div>
                    </div>
                    <div className="text-xs text-ink-dim mt-0.5">
                      {setsCompleted} sets · {Math.round(totalVolumeForSession(s))} kg total · {s.durationMinutes} min
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <BottomSheet
        open={open !== null}
        onClose={() => setOpen(null)}
        title={open ? `Day ${open.dayNumber} · ${fmtDate(open.date.slice(0, 10))}` : ""}
      >
        {open && (
          <div className="space-y-3">
            <div className="text-xs text-ink-dim">
              {open.durationMinutes} min · {Math.round(totalVolumeForSession(open))} kg total volume
            </div>
            <ul className="space-y-2">
              {open.exercises.map((e) => (
                <li key={e.exerciseId} className="bg-bg-subtle rounded-xl p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="font-semibold text-sm">{e.name}</div>
                    <button
                      onClick={() => {
                        setFilterId(e.exerciseId);
                        setOpen(null);
                      }}
                      className="text-[11px] text-accent"
                    >
                      Track
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {e.sets.map((s, i) => (
                      <span
                        key={i}
                        className={`text-xs px-2 py-0.5 rounded-md ${
                          s.completed ? "bg-accent/20 text-accent" : "bg-bg-card text-ink-faint line-through"
                        }`}
                      >
                        {s.weight}×{s.reps}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            <button
              onClick={() => {
                if (confirm("Delete this session?")) {
                  deleteSession(open.id);
                  setOpen(null);
                }
              }}
              className="w-full h-12 rounded-xl bg-accent-danger/15 text-accent-danger font-semibold flex items-center justify-center gap-2"
            >
              <Trash2 size={16} /> Delete session
            </button>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
