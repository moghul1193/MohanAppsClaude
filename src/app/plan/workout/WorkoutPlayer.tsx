"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CheckCircle2, Clock, Trophy, Tv } from "lucide-react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import type { Day, Exercise, Session, SessionExercise } from "@/types";
import { uid } from "@/utils/uid";
import { fmtDate, todayISO } from "@/utils/dateHelpers";
import { isNewPR, lastSessionForExercise, totalVolumeForSession } from "@/utils/prCalculator";
import RestTimer from "@/components/RestTimer";
import NumberStepper from "@/components/NumberStepper";
import { showToast } from "@/components/Toast";
import BottomSheet from "@/components/BottomSheet";

const FORM_CUES: Record<string, string[]> = {
  "bench-bb": [
    "Retract scapulae, lift chest",
    "Bar to lower chest, elbows ~70°",
    "Drive feet through floor"
  ],
  "bench-bb-light": [
    "Retract scapulae, lift chest",
    "Bar to lower chest, elbows ~70°",
    "Drive feet through floor"
  ],
  "deadlift-bb": [
    "Bar over mid-foot, hip hinge",
    "Brace core, neutral spine",
    "Push the floor away"
  ],
  "rdl-bb": [
    "Soft knees, hinge from hips",
    "Bar travels along legs",
    "Stretch hamstrings, then drive hips"
  ],
  "squat-bb": [
    "Brace core, knees track toes",
    "Sit between hips, chest up",
    "Drive through whole foot"
  ],
  "row-bb": ["Hinge ~45°", "Pull bar to lower ribs", "Squeeze shoulder blades"]
};

export default function WorkoutPlayer() {
  const router = useRouter();
  const params = useSearchParams();
  const { data, setCurrentSession, saveSession } = useApp();
  const dayNumber = Number(params.get("day") ?? "1");
  const day = useMemo<Day | undefined>(
    () => data.plan.find((d) => d.dayNumber === dayNumber),
    [data.plan, dayNumber]
  );

  const [session, setSessionState] = useState<Session | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [restRunning, setRestRunning] = useState<{ seconds: number } | null>(null);
  const [showFormCues, setShowFormCues] = useState(false);
  const [showTutorials, setShowTutorials] = useState(false);
  const [startedAt] = useState(() => Date.now());

  // Initialize session: resume if currentSession matches this day, else build fresh
  useEffect(() => {
    if (!day) return;
    if (session) return;
    const existing = data.currentSession;
    if (existing && existing.dayNumber === day.dayNumber) {
      setSessionState(existing);
      // resume on first incomplete set
      const idx = existing.exercises.findIndex((e) =>
        e.sets.some((s) => !s.completed)
      );
      setActiveIdx(idx >= 0 ? idx : existing.exercises.length - 1);
      return;
    }
    const fresh: Session = {
      id: uid("sess"),
      dayNumber: day.dayNumber,
      date: new Date().toISOString(),
      durationMinutes: 0,
      exercises: day.exercises.map<SessionExercise>((ex) => {
        const last = lastSessionForExercise(data.sessions, ex.id);
        return {
          exerciseId: ex.id,
          name: ex.name,
          sets: Array.from({ length: ex.sets }).map(() => ({
            weight: last?.sets[0]?.weight ?? 0,
            reps: last?.sets[0]?.reps ?? Number(ex.reps.split(/\D/)[0] || 0),
            completed: false
          }))
        };
      })
    };
    setSessionState(fresh);
    setCurrentSession(fresh);
    // Show form cues for big lifts on first launch
    if (day.exercises[0]?.isMainLift && FORM_CUES[day.exercises[0].id]) {
      setShowFormCues(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, data.currentSession]);

  // Persist current session as it changes
  useEffect(() => {
    if (session) setCurrentSession(session);
  }, [session, setCurrentSession]);

  // Keep screen awake during workout (Wake Lock API; iOS 16.4+ supports it)
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    type WLNav = Navigator & { wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinel> } };
    const nav = (typeof navigator !== "undefined" ? (navigator as WLNav) : null);
    async function acquire() {
      try {
        if (nav?.wakeLock) {
          const l = await nav.wakeLock.request("screen");
          if (!cancelled) lock = l;
        }
      } catch {
        /* ignore */
      }
    }
    acquire();
    const handler = () => {
      if (document.visibilityState === "visible") acquire();
    };
    document.addEventListener("visibilitychange", handler);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handler);
      lock?.release().catch(() => undefined);
    };
  }, []);

  if (!day) {
    return (
      <div className="p-4">
        <p className="text-ink-dim">Day not found.</p>
        <Link href="/plan" className="text-accent">Back to plan</Link>
      </div>
    );
  }

  if (!session) {
    return <div className="p-4 text-ink-dim">Loading…</div>;
  }

  const dayDef: Day = day;
  const sess: Session = session;
  const exDef: Exercise = dayDef.exercises[activeIdx];
  const exSession: SessionExercise = sess.exercises[activeIdx];
  const linkedTutorials = data.library.filter((l) => l.exerciseIds.includes(exDef.id));
  const lastEx = lastSessionForExercise(data.sessions, exDef.id);
  const lastBest = lastEx
    ? lastEx.sets
        .filter((s) => s.completed)
        .sort((a, b) => b.weight - a.weight || b.reps - a.reps)[0]
    : null;

  function patchSet(setIdx: number, patch: Partial<{ weight: number; reps: number; completed: boolean }>) {
    setSessionState((s) => {
      if (!s) return s;
      const exercises = s.exercises.map((e, i) =>
        i === activeIdx
          ? {
              ...e,
              sets: e.sets.map((st, si) => (si === setIdx ? { ...st, ...patch } : st))
            }
          : e
      );
      return { ...s, exercises };
    });
  }

  function completeSet(setIdx: number) {
    const set = exSession.sets[setIdx];
    patchSet(setIdx, { completed: true });
    // PR check (main lifts only)
    if (exDef.isMainLift && isNewPR(data.sessions, exDef.id, set.weight, set.reps)) {
      showToast(`🏆 New PR on ${exDef.name}: ${set.weight}kg × ${set.reps}`, "success");
    } else {
      showToast(`Set ${setIdx + 1} logged`, "info");
    }
    // Start rest timer if applicable and there are remaining sets or exercises
    const hasMoreInThis = exSession.sets.some((_, i) => i > setIdx && !exSession.sets[i].completed);
    const hasMoreLater = activeIdx < sess.exercises.length - 1;
    if (exDef.restSeconds > 0 && (hasMoreInThis || hasMoreLater)) {
      setRestRunning({ seconds: exDef.restSeconds });
    }
  }

  function next() {
    if (activeIdx < sess.exercises.length - 1) {
      setActiveIdx(activeIdx + 1);
      setRestRunning(null);
      const nextEx = dayDef.exercises[activeIdx + 1];
      if (nextEx?.isMainLift && FORM_CUES[nextEx.id]) {
        setShowFormCues(true);
      }
    }
  }

  function prev() {
    if (activeIdx > 0) {
      setActiveIdx(activeIdx - 1);
      setRestRunning(null);
    }
  }

  function endWorkout() {
    if (!session) return;
    const completedSets = session.exercises.flatMap((e) => e.sets).filter((s) => s.completed).length;
    if (completedSets === 0) {
      if (!confirm("End without logging any sets? The session will be discarded.")) return;
      setCurrentSession(undefined);
      router.replace("/");
      return;
    }
    const durationMinutes = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
    const final: Session = { ...session, durationMinutes };
    saveSession(final);
    showToast(`Workout saved · ${Math.round(totalVolumeForSession(final))} kg total`, "success");
    router.replace("/");
  }

  const totalSets = session.exercises.reduce((sum, e) => sum + e.sets.length, 0);
  const doneSets = session.exercises.reduce((sum, e) => sum + e.sets.filter((s) => s.completed).length, 0);
  const stepKg = exDef.isCardio || exDef.isCore ? 0 : 2.5;

  return (
    <div className="min-h-dvh">
      <div className="sticky top-0 z-30 bg-bg/95 backdrop-blur border-b border-bg-subtle safe-pt">
        <div className="px-4 py-2.5 flex items-center justify-between">
          <button onClick={() => router.back()} className="p-2 -ml-2" aria-label="Back">
            <ChevronLeft size={20} />
          </button>
          <div className="text-center text-sm">
            <div className="font-semibold">Day {day.dayNumber} · {day.name}</div>
            <div className="text-[11px] text-ink-dim">
              {doneSets}/{totalSets} sets · {fmtDate(todayISO(), "MMM d")}
            </div>
          </div>
          <button
            onClick={endWorkout}
            className="text-xs font-semibold text-accent px-2.5 py-1.5 rounded-lg"
          >
            End
          </button>
        </div>
        <div className="h-1 bg-bg-subtle">
          <div
            className="h-full bg-accent transition-all"
            style={{ width: totalSets ? `${(doneSets / totalSets) * 100}%` : "0%" }}
          />
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div>
          <div className="text-xs uppercase tracking-wide text-ink-dim mb-1">
            Exercise {activeIdx + 1} of {session.exercises.length}
            {exDef.isMainLift && <span className="ml-2 text-accent-warn">★ Main lift</span>}
          </div>
          <h1 className="text-2xl font-bold leading-tight">{exDef.name}</h1>
          <div className="text-sm text-ink-dim mt-1">
            Target: {exDef.sets} × {exDef.reps}
            {exDef.notes && <> · {exDef.notes}</>}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {linkedTutorials.length > 0 && (
            <button
              onClick={() => setShowTutorials(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-bg-card border border-bg-subtle text-accent-info"
            >
              <Tv size={14} /> Watch tutorial ({linkedTutorials.length})
            </button>
          )}
          {exDef.isMainLift && FORM_CUES[exDef.id] && (
            <button
              onClick={() => setShowFormCues(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-bg-card border border-bg-subtle text-accent-warn"
            >
              <Trophy size={14} /> Form cues
            </button>
          )}
        </div>

        {lastBest && (
          <div className="rounded-xl bg-bg-card border border-bg-subtle px-3 py-2 text-xs flex items-center gap-2 text-ink-dim">
            <Clock size={14} className="text-accent" />
            <span>
              Last time: <span className="text-ink font-semibold">{lastBest.weight}kg × {lastBest.reps}</span>
            </span>
          </div>
        )}

        <ul className="space-y-2">
          {exSession.sets.map((set, i) => {
            const completed = set.completed;
            return (
              <li
                key={i}
                className={`rounded-2xl border p-3 ${
                  completed ? "border-accent/40 bg-accent/5" : "border-bg-subtle bg-bg-card"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs uppercase tracking-wide text-ink-dim">
                    Set {i + 1} of {exSession.sets.length}
                  </div>
                  {completed && (
                    <span className="inline-flex items-center gap-1 text-accent text-xs">
                      <CheckCircle2 size={14} /> Done
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {exDef.isCardio || exDef.isCore ? (
                    <div className="col-span-2">
                      <NumberStepper
                        label="Time / reps"
                        value={set.reps}
                        onChange={(v) => patchSet(i, { reps: v })}
                        step={1}
                        min={0}
                        max={9999}
                        decimals={0}
                      />
                    </div>
                  ) : (
                    <>
                      <NumberStepper
                        label="Weight"
                        value={set.weight}
                        onChange={(v) => patchSet(i, { weight: v })}
                        step={stepKg}
                        decimals={1}
                        suffix="kg"
                      />
                      <NumberStepper
                        label="Reps"
                        value={set.reps}
                        onChange={(v) => patchSet(i, { reps: v })}
                        step={1}
                        min={0}
                        max={999}
                        decimals={0}
                      />
                    </>
                  )}
                </div>
                <button
                  onClick={() => completeSet(i)}
                  disabled={completed}
                  className={`mt-3 w-full h-12 rounded-xl font-semibold ${
                    completed
                      ? "bg-bg-subtle text-ink-dim"
                      : "bg-accent text-black active:scale-[0.99]"
                  }`}
                >
                  {completed ? "Completed" : "Complete Set"}
                </button>
              </li>
            );
          })}
        </ul>

        {restRunning && (
          <RestTimer
            key={`${activeIdx}-${restRunning.seconds}-${Date.now()}`}
            seconds={restRunning.seconds}
            onCancel={() => setRestRunning(null)}
          />
        )}

        <div className="flex gap-2 pt-2">
          <button
            onClick={prev}
            disabled={activeIdx === 0}
            className="flex-1 h-12 rounded-xl bg-bg-subtle disabled:opacity-40 flex items-center justify-center gap-1"
          >
            <ChevronLeft size={18} /> Prev
          </button>
          <button
            onClick={next}
            disabled={activeIdx === session.exercises.length - 1}
            className="flex-1 h-12 rounded-xl bg-bg-card border border-bg-subtle disabled:opacity-40 flex items-center justify-center gap-1"
          >
            Next <ChevronRight size={18} />
          </button>
        </div>

        <button
          onClick={endWorkout}
          className="w-full h-14 rounded-2xl bg-accent text-black font-bold mt-2"
        >
          End Workout
        </button>
      </div>

      <BottomSheet
        open={showFormCues}
        onClose={() => setShowFormCues(false)}
        title={`Form cues — ${exDef.name}`}
      >
        <ul className="space-y-2 mb-3">
          {(FORM_CUES[exDef.id] ?? []).map((c, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <span className="w-5 h-5 rounded-full bg-accent text-black text-xs font-bold flex items-center justify-center flex-shrink-0">
                {i + 1}
              </span>
              {c}
            </li>
          ))}
        </ul>
        {linkedTutorials.length > 0 && (
          <Link
            href={`/more/library/${linkedTutorials[0].id}`}
            className="block text-center h-12 leading-[3rem] rounded-xl bg-accent-info text-black font-semibold"
          >
            Watch tutorial
          </Link>
        )}
      </BottomSheet>

      <BottomSheet
        open={showTutorials}
        onClose={() => setShowTutorials(false)}
        title="Tutorials for this exercise"
      >
        <ul className="space-y-2">
          {linkedTutorials.map((t) => (
            <li key={t.id}>
              <Link
                href={`/more/library/${t.id}`}
                className="block bg-bg-subtle rounded-xl p-3"
                onClick={() => setShowTutorials(false)}
              >
                <div className="font-semibold text-sm">{t.title}</div>
                <div className="text-[11px] text-ink-dim">{t.type}</div>
              </Link>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </div>
  );
}
