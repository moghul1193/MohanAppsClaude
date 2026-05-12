"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Camera, Trash2, History as HistoryIcon } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/Card";
import MoodPicker from "@/components/MoodPicker";
import EnergyPicker from "@/components/EnergyPicker";
import NumberStepper from "@/components/NumberStepper";
import PhotoImg from "@/components/PhotoImg";
import { useApp } from "@/context/AppContext";
import { todayISO, fmtDate } from "@/utils/dateHelpers";
import type { DailyLog } from "@/types";
import { uid } from "@/utils/uid";
import { deletePhoto, savePhoto } from "@/storage/storage";
import { showToast } from "@/components/Toast";

export default function LogPage() {
  const params = useSearchParams();
  const { data, upsertDailyLog } = useApp();
  const [date, setDate] = useState<string>(params.get("date") ?? todayISO());
  const existing = data.dailyLogs[date];
  const session = useMemo(
    () => data.sessions.find((s) => s.id === existing?.workoutSessionId)
       ?? data.sessions.find((s) => s.date.slice(0, 10) === date),
    [data.sessions, existing?.workoutSessionId, date]
  );

  const [draft, setDraft] = useState<DailyLog>(() => existing ?? { date });

  useEffect(() => {
    setDraft(data.dailyLogs[date] ?? { date });
  }, [date, data.dailyLogs]);

  function patch(p: Partial<DailyLog>) {
    setDraft((d) => ({ ...d, ...p, date }));
  }

  async function onAddPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const id = uid("ph");
    try {
      await savePhoto(id, file);
      patch({ photoIds: [...(draft.photoIds ?? []), id] });
    } catch (err) {
      showToast("Could not save photo", "warn");
      console.error(err);
    }
  }

  async function onRemovePhoto(id: string) {
    try {
      await deletePhoto(id);
    } catch {
      /* ignore */
    }
    patch({ photoIds: (draft.photoIds ?? []).filter((p) => p !== id) });
  }

  function save() {
    const cleaned: DailyLog = {
      ...draft,
      date,
      workoutSessionId: session?.id
    };
    upsertDailyLog(cleaned);
    showToast("Entry saved", "success");
  }

  return (
    <>
      <AppHeader
        title={fmtDate(date, "EEEE, MMM d")}
        subtitle="Daily journal"
        right={
          <Link
            href="/log/history"
            className="p-2 rounded-lg active:bg-bg-subtle text-ink"
            aria-label="History"
          >
            <HistoryIcon size={20} />
          </Link>
        }
      />
      <div className="p-4 space-y-4">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value || todayISO())}
          max={todayISO()}
          className="bg-bg-subtle rounded-xl px-3 py-2.5 text-sm outline-none w-full"
        />

        <Card>
          <Section label="Mood">
            <MoodPicker value={draft.mood} onChange={(v) => patch({ mood: v })} />
          </Section>
          <div className="h-3" />
          <Section label="Energy">
            <EnergyPicker value={draft.energy} onChange={(v) => patch({ energy: v })} />
          </Section>
        </Card>

        <Card>
          <div className="grid grid-cols-2 gap-3">
            <NumberStepper
              label="Sleep (hours)"
              value={draft.sleepHours ?? 0}
              onChange={(v) => patch({ sleepHours: v })}
              step={0.5}
              decimals={1}
              min={0}
              max={16}
            />
            <NumberStepper
              label="Weight (kg)"
              value={draft.bodyWeightKg ?? 0}
              onChange={(v) => patch({ bodyWeightKg: v })}
              step={0.1}
              decimals={1}
              min={0}
              max={300}
            />
          </div>
        </Card>

        <Card>
          <div className="text-xs uppercase tracking-wide text-ink-dim mb-1.5">Workout</div>
          {session ? (
            <Link href="/more/history" className="block text-sm">
              <span className="text-accent font-semibold">✓ Day {session.dayNumber}</span>
              <span className="text-ink-dim ml-2">{session.exercises.length} exercises · {session.durationMinutes} min</span>
            </Link>
          ) : (
            <p className="text-sm text-ink-dim">No workout logged for this day.</p>
          )}
        </Card>

        <Card>
          <div className="text-xs uppercase tracking-wide text-ink-dim mb-1.5">Notes</div>
          <textarea
            value={draft.notes ?? ""}
            onChange={(e) => patch({ notes: e.target.value })}
            placeholder="How did it feel? Wins, struggles, what to remember…"
            rows={5}
            className="w-full bg-bg-subtle rounded-xl px-3 py-2.5 outline-none text-sm leading-relaxed resize-none"
          />
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs uppercase tracking-wide text-ink-dim">Progress photos</div>
            <label className="text-xs font-semibold text-accent flex items-center gap-1 px-2 py-1 rounded-lg bg-accent/10 cursor-pointer">
              <Camera size={14} /> Add
              <input type="file" accept="image/*" capture="environment" onChange={onAddPhoto} className="hidden" />
            </label>
          </div>
          {draft.photoIds && draft.photoIds.length > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {draft.photoIds.map((pid) => (
                <div key={pid} className="relative aspect-square rounded-xl overflow-hidden bg-bg-subtle">
                  <PhotoImg photoId={pid} className="w-full h-full object-cover" />
                  <button
                    onClick={() => onRemovePhoto(pid)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white"
                    aria-label="Remove"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-ink-dim">No photos yet. Tap Add to capture one.</p>
          )}
        </Card>

        <button
          onClick={save}
          className="w-full h-14 rounded-2xl bg-accent text-black font-bold"
        >
          Save Entry
        </button>
      </div>
    </>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-ink-dim mb-2">{label}</div>
      {children}
    </div>
  );
}
