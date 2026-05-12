"use client";

import Link from "next/link";
import { Check, ChevronRight, Bed, Dumbbell } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { todayISO, rangeOfDays, fmtDate } from "@/utils/dateHelpers";
import AppHeader from "@/components/AppHeader";
import { useState } from "react";

export default function PlanPage() {
  const { data } = useApp();
  const [expanded, setExpanded] = useState<number | null>(null);

  const today = todayISO();
  const last7 = rangeOfDays(today, 7);
  const sessionsByDate = new Map<string, number>();
  for (const s of data.sessions) sessionsByDate.set(s.date.slice(0, 10), s.dayNumber);

  return (
    <>
      <AppHeader title="Weekly Plan" subtitle="Your 5-day split (with 2 rest days)" />
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-7 gap-1">
          {last7.map((d) => {
            const dayNum = sessionsByDate.get(d);
            const isToday = d === today;
            return (
              <div
                key={d}
                className={`flex flex-col items-center gap-1 p-1.5 rounded-xl ${
                  isToday ? "bg-accent/10 border border-accent/40" : ""
                }`}
              >
                <div className="text-[9px] uppercase text-ink-faint">{fmtDate(d, "EEEEE")}</div>
                <div className="text-sm font-semibold">{fmtDate(d, "d")}</div>
                <div
                  className={`w-2 h-2 rounded-full ${dayNum ? "bg-accent" : "bg-bg-subtle"}`}
                />
              </div>
            );
          })}
        </div>

        <ul className="space-y-2">
          {data.plan.map((day) => {
            const isOpen = expanded === day.dayNumber;
            return (
              <li key={day.dayNumber} className="bg-bg-card rounded-2xl border border-bg-subtle overflow-hidden">
                <button
                  onClick={() => setExpanded(isOpen ? null : day.dayNumber)}
                  className="w-full px-4 py-3 flex items-center gap-3"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${
                      day.isRest ? "bg-bg-subtle text-ink-dim" : "bg-accent/15 text-accent"
                    }`}
                  >
                    {day.isRest ? <Bed size={18} /> : day.dayNumber}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold">
                      Day {day.dayNumber} — {day.name}
                    </div>
                    <div className="text-xs text-ink-dim">{day.subtitle}</div>
                  </div>
                  <ChevronRight
                    size={18}
                    className={`text-ink-dim transition ${isOpen ? "rotate-90" : ""}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-3 border-t border-bg-subtle">
                    <ul className="divide-y divide-bg-subtle">
                      {day.exercises.map((ex) => (
                        <li key={ex.id} className="py-2.5 flex items-start gap-2">
                          <div className="text-[10px] uppercase tracking-wide text-ink-faint mt-1 w-12">
                            {ex.isMainLift ? "Main" : ex.isCardio ? "Cardio" : ex.isCore ? "Core" : "Acc"}
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium">{ex.name}</div>
                            <div className="text-xs text-ink-dim">
                              {ex.sets} × {ex.reps} · rest {ex.restSeconds}s
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={`/plan/workout?day=${day.dayNumber}`}
                      className="mt-3 flex items-center justify-center gap-2 h-12 rounded-xl bg-accent text-black font-semibold"
                    >
                      <Dumbbell size={18} />
                      {day.isRest ? "Open" : "Start"} Day {day.dayNumber}
                    </Link>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
