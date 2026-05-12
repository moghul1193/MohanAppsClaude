"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Dumbbell, Bed, ChevronRight } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { suggestNextDay } from "@/utils/planHelpers";
import { todayISO, fmtDate, rangeOfDays } from "@/utils/dateHelpers";
import { currentStreak, workoutsThisWeek } from "@/utils/streakCalculator";
import { totalsForLog } from "@/utils/macroCalculator";
import MacroProgressBar from "@/components/MacroProgressBar";
import StreakBadge from "@/components/StreakBadge";
import { Card } from "@/components/Card";

export default function HomePage() {
  const { data, ready } = useApp();
  if (!ready) return <LoadingShell />;

  const today = todayISO();
  const day = suggestNextDay(data.plan, data.sessions);
  const todaysSession = data.sessions.find((s) => s.date.slice(0, 10) === today);
  const todaysDietLog = data.dietLogs[today];
  const todaysDailyLog = data.dailyLogs[today];
  const totals = totalsForLog(todaysDietLog);

  const last7 = rangeOfDays(today, 7);
  const sessionDays = new Set(data.sessions.map((s) => s.date.slice(0, 10)));
  const latestWeight = (() => {
    if (data.weightLog.length === 0) return data.profile.startingWeightKg;
    return data.weightLog[data.weightLog.length - 1].kg;
  })();

  const noteSnippet = todaysDailyLog?.notes
    ? todaysDailyLog.notes.split("\n").find((l) => l.trim())?.slice(0, 80)
    : null;

  const installDate = new Date(data.settings.installDateISO);
  const daysSinceInstall = Math.floor((Date.now() - installDate.getTime()) / 86400000);
  const showBeginnerBanner = daysSinceInstall < 14;

  return (
    <div className="p-4 space-y-4">
      <header className="pt-2">
        <p className="text-ink-dim text-sm">{fmtDate(today, "EEEE, MMM d")}</p>
        <h1 className="text-3xl font-bold tracking-tight mt-1">
          Day {day.dayNumber} — {day.name}
        </h1>
        <p className="text-ink-dim mt-1">{day.subtitle}</p>
      </header>

      {showBeginnerBanner && (
        <div className="rounded-2xl bg-accent-info/10 border border-accent-info/30 p-3 text-sm">
          <span className="font-semibold text-accent-info">Week 1–2:</span>{" "}
          <span className="text-ink-dim">Focus on form. Use light weight.</span>
        </div>
      )}

      <Link
        href={`/plan/workout?day=${day.dayNumber}`}
        className={`flex items-center justify-center gap-2 h-16 rounded-2xl font-bold text-lg shadow-lg ${
          day.isRest
            ? "bg-bg-card border border-bg-subtle text-ink"
            : "bg-accent text-black"
        }`}
      >
        {day.isRest ? <Bed size={22} /> : <Dumbbell size={22} />}
        {todaysSession ? "Resume Workout" : day.isRest ? "Open Rest Day" : "Start Workout"}
      </Link>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-ink-dim uppercase tracking-wide">This week</h2>
          <span className="text-xs text-ink-faint">{workoutsThisWeek(data.sessions)} workouts</span>
        </div>
        <div className="flex justify-between">
          {last7.map((d) => {
            const isToday = d === today;
            const did = sessionDays.has(d);
            return (
              <div key={d} className="flex flex-col items-center gap-1.5">
                <div className="text-[10px] text-ink-faint uppercase">{fmtDate(d, "EEEEE")}</div>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                    did
                      ? "bg-accent text-black"
                      : isToday
                      ? "border border-accent text-accent"
                      : "bg-bg-subtle text-ink-dim"
                  }`}
                >
                  {did ? "✓" : fmtDate(d, "d")}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-ink-dim uppercase tracking-wide">Today's Diet</h2>
          <Link href="/diet" className="text-xs text-accent flex items-center gap-0.5">
            Open <ChevronRight size={14} />
          </Link>
        </div>
        <div className="space-y-2.5">
          <MacroProgressBar
            label="Calories"
            current={totals.calories}
            target={data.targets.calories}
            unit=" kcal"
          />
          <MacroProgressBar
            label="Protein"
            current={totals.protein}
            target={data.targets.protein}
            unit="g"
            accent="blue"
          />
          <MacroProgressBar
            label="Water"
            current={todaysDietLog?.waterMl ?? 0}
            target={data.targets.waterMl}
            unit=" ml"
            accent="blue"
          />
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-ink-dim uppercase tracking-wide">Today's Log</h2>
          <Link href="/log" className="text-xs text-accent flex items-center gap-0.5">
            {todaysDailyLog ? "Edit" : "Add"} <ChevronRight size={14} />
          </Link>
        </div>
        {noteSnippet ? (
          <p className="text-sm text-ink line-clamp-2">{noteSnippet}</p>
        ) : (
          <p className="text-sm text-ink-dim">No entry yet. How are you feeling today?</p>
        )}
      </Card>

      <div className="grid grid-cols-3 gap-2">
        <Card className="text-center !p-3">
          <div className="text-[10px] uppercase tracking-wide text-ink-faint">Streak</div>
          <div className="mt-1.5 flex justify-center">
            <StreakBadge days={currentStreak(data.sessions)} />
          </div>
        </Card>
        <Card className="text-center !p-3">
          <div className="text-[10px] uppercase tracking-wide text-ink-faint">Workouts</div>
          <div className="text-2xl font-bold mt-1">{data.sessions.length}</div>
        </Card>
        <Card className="text-center !p-3">
          <div className="text-[10px] uppercase tracking-wide text-ink-faint">Weight</div>
          <div className="text-2xl font-bold mt-1 tabular-nums">
            {latestWeight.toFixed(1)}
            <span className="text-xs text-ink-dim ml-0.5">kg</span>
          </div>
        </Card>
      </div>
    </div>
  );
}

function LoadingShell() {
  return (
    <div className="p-4 space-y-4 animate-pulse">
      <div className="h-8 w-48 bg-bg-subtle rounded" />
      <div className="h-16 bg-bg-subtle rounded-2xl" />
      <div className="h-28 bg-bg-subtle rounded-2xl" />
    </div>
  );
}
