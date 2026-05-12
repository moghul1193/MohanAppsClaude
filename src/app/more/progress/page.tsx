"use client";

import { useMemo } from "react";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/Card";
import WeightChart from "@/components/WeightChart";
import VolumeChart from "@/components/VolumeChart";
import { useApp } from "@/context/AppContext";
import { bestSetForExercise, totalVolumeForSession } from "@/utils/prCalculator";
import { currentStreak, longestStreak, workoutsThisWeek } from "@/utils/streakCalculator";
import { totalsForLog } from "@/utils/macroCalculator";
import { rangeOfDays, todayISO, fmtDate } from "@/utils/dateHelpers";
import { startOfWeek, format } from "date-fns";

const PR_EXERCISES = [
  { id: "bench-bb", label: "Bench" },
  { id: "squat-bb", label: "Squat" },
  { id: "deadlift-bb", label: "Deadlift" },
  { id: "row-bb", label: "Bent Row" },
  { id: "pullup-machine", label: "Assisted Pull-up" }
];

export default function ProgressPage() {
  const { data } = useApp();

  const weekVolume = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of data.sessions) {
      const wkStart = format(startOfWeek(new Date(s.date), { weekStartsOn: 1 }), "MMM d");
      map.set(wkStart, (map.get(wkStart) ?? 0) + totalVolumeForSession(s));
    }
    return Array.from(map.entries())
      .map(([week, volume]) => ({ week, volume }))
      .slice(-8);
  }, [data.sessions]);

  const last30 = rangeOfDays(todayISO(), 30);
  const proteinAdherence = (() => {
    if (last30.length === 0) return 0;
    let hit = 0, logged = 0;
    for (const d of last30) {
      const log = data.dietLogs[d];
      if (log && log.meals.some((m) => m.items.length > 0)) {
        logged++;
        const t = totalsForLog(log);
        if (t.protein >= data.targets.protein * 0.95) hit++;
      }
    }
    return logged > 0 ? Math.round((hit / logged) * 100) : 0;
  })();

  const sleepAvg = (() => {
    const last7 = rangeOfDays(todayISO(), 7);
    const vals = last7
      .map((d) => data.dailyLogs[d]?.sleepHours)
      .filter((v): v is number => typeof v === "number" && v > 0);
    if (vals.length === 0) return null;
    return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
  })();

  return (
    <>
      <AppHeader title="Progress" subtitle="Trends & PRs" back />
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Workouts" value={String(data.sessions.length)} />
          <Stat label="This week" value={`${workoutsThisWeek(data.sessions)}`} />
          <Stat label="Current streak" value={`${currentStreak(data.sessions)}d`} accent="warn" />
          <Stat label="Best streak" value={`${longestStreak(data.sessions)}d`} />
        </div>

        <Card>
          <SectionTitle title="Body weight" />
          <WeightChart data={data.weightLog} />
        </Card>

        <Card>
          <SectionTitle title="Weekly volume" subtitle="Total kg lifted" />
          <VolumeChart data={weekVolume} />
        </Card>

        <Card>
          <SectionTitle title="Personal records" />
          <ul className="divide-y divide-bg-subtle">
            {PR_EXERCISES.map((p) => {
              const best = bestSetForExercise(data.sessions, p.id);
              return (
                <li key={p.id} className="flex items-center justify-between py-2.5">
                  <span className="text-sm">{p.label}</span>
                  {best ? (
                    <span className="text-sm tabular-nums">
                      <span className="font-semibold">{best.weight}kg</span>
                      <span className="text-ink-dim"> × {best.reps}</span>
                      <span className="text-[10px] text-ink-faint ml-2">{fmtDate(best.date.slice(0, 10), "MMM d")}</span>
                    </span>
                  ) : (
                    <span className="text-xs text-ink-faint">—</span>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <SectionTitle title="Diet & recovery" subtitle="Last 30 days" />
          <div className="grid grid-cols-2 gap-2 mt-2">
            <Stat
              label="Protein hit %"
              value={`${proteinAdherence}%`}
              accent={proteinAdherence >= 70 ? "green" : proteinAdherence >= 40 ? "warn" : "danger"}
              compact
            />
            <Stat
              label="Sleep avg (7d)"
              value={sleepAvg !== null ? `${sleepAvg} h` : "—"}
              compact
            />
          </div>
        </Card>
      </div>
    </>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-2">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-dim">{title}</h2>
      {subtitle && <p className="text-[11px] text-ink-faint">{subtitle}</p>}
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
  compact
}: {
  label: string;
  value: string;
  accent?: "green" | "warn" | "danger";
  compact?: boolean;
}) {
  const color =
    accent === "warn"
      ? "text-accent-warn"
      : accent === "danger"
      ? "text-accent-danger"
      : "text-ink";
  return (
    <div className={`bg-bg-card rounded-2xl border border-bg-subtle ${compact ? "p-3" : "p-4"} text-center`}>
      <div className="text-[10px] uppercase tracking-wide text-ink-faint">{label}</div>
      <div className={`text-xl font-bold mt-1 tabular-nums ${color}`}>{value}</div>
    </div>
  );
}
