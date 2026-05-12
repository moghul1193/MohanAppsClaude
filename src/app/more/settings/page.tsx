"use client";

import { useRef, useState } from "react";
import { Download, Moon, RotateCcw, Sun, Upload } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/Card";
import { useApp } from "@/context/AppContext";
import { showToast } from "@/components/Toast";
import { clearAllPhotos, getAllPhotos, savePhoto } from "@/storage/storage";
import type { AppData } from "@/types";

interface ExportShape {
  version: 1;
  exportedAt: string;
  app: AppData;
  photos: { id: string; type: string; dataB64: string }[];
}

function blobToBase64(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => {
      const s = String(fr.result);
      // strip "data:...;base64,"
      const idx = s.indexOf(",");
      resolve(idx >= 0 ? s.slice(idx + 1) : s);
    };
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(b);
  });
}

function base64ToBlob(b64: string, type: string): Blob {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type });
}

export default function SettingsPage() {
  const { data, updateProfile, updateTargets, updateSettings, importAll, resetAll } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function exportJson() {
    setBusy(true);
    try {
      const photos = await getAllPhotos();
      const encoded = await Promise.all(
        photos.map(async (p) => ({
          id: p.id,
          type: p.blob.type || "image/jpeg",
          dataB64: await blobToBase64(p.blob)
        }))
      );
      const payload: ExportShape = {
        version: 1,
        exportedAt: new Date().toISOString(),
        app: data,
        photos: encoded
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `mygym-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Backup downloaded", "success");
    } catch (err) {
      console.error(err);
      showToast("Export failed", "warn");
    } finally {
      setBusy(false);
    }
  }

  async function importJson(file: File) {
    setBusy(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as ExportShape;
      if (!parsed || parsed.version !== 1 || !parsed.app) {
        throw new Error("Invalid backup file");
      }
      if (
        !confirm(
          "Importing will overwrite ALL current data (workouts, diet, library, photos). Continue?"
        )
      ) {
        return;
      }
      // restore photos
      await clearAllPhotos();
      if (Array.isArray(parsed.photos)) {
        for (const p of parsed.photos) {
          await savePhoto(p.id, base64ToBlob(p.dataB64, p.type));
        }
      }
      importAll(parsed.app);
      showToast("Imported successfully", "success");
    } catch (err) {
      console.error(err);
      showToast("Could not import file", "warn");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function reset() {
    if (!confirm("Erase ALL local data (workouts, diet, library, photos, settings)? This cannot be undone.")) return;
    if (!confirm("Really reset everything? Last chance.")) return;
    clearAllPhotos().catch(() => undefined);
    resetAll();
    showToast("All data cleared", "warn");
  }

  return (
    <>
      <AppHeader title="Settings" back />
      <div className="p-4 space-y-4">
        <Card>
          <SectionTitle title="Profile" />
          <div className="space-y-3">
            <Field label="Name">
              <input
                value={data.profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                className="bg-bg-subtle rounded-xl px-3 py-2.5 outline-none w-full"
              />
            </Field>
            <div className="grid grid-cols-3 gap-2">
              <Num label="Age" value={data.profile.age} onChange={(v) => updateProfile({ age: v })} />
              <Num
                label="Height (cm)"
                value={data.profile.heightCm}
                onChange={(v) => updateProfile({ heightCm: v })}
              />
              <Num
                label="Start kg"
                value={data.profile.startingWeightKg}
                onChange={(v) => updateProfile({ startingWeightKg: v })}
                step={0.5}
              />
            </div>
          </div>
        </Card>

        <Card>
          <SectionTitle title="Daily targets" />
          <div className="grid grid-cols-2 gap-2">
            <Num
              label="Calories"
              value={data.targets.calories}
              onChange={(v) => updateTargets({ calories: v })}
            />
            <Num
              label="Protein (g)"
              value={data.targets.protein}
              onChange={(v) => updateTargets({ protein: v })}
            />
            <Num
              label="Carbs (g)"
              value={data.targets.carbs}
              onChange={(v) => updateTargets({ carbs: v })}
            />
            <Num
              label="Fat (g)"
              value={data.targets.fat}
              onChange={(v) => updateTargets({ fat: v })}
            />
            <Num
              label="Water (ml)"
              value={data.targets.waterMl}
              onChange={(v) => updateTargets({ waterMl: v })}
              step={250}
            />
            <Field label="Reminder">
              <input
                type="time"
                value={data.targets.workoutReminder ?? ""}
                onChange={(e) => updateTargets({ workoutReminder: e.target.value })}
                className="bg-bg-subtle rounded-xl px-3 py-2.5 outline-none w-full"
              />
            </Field>
          </div>
        </Card>

        <Card>
          <SectionTitle title="Meal slots" subtitle="Comma-separated" />
          <input
            value={data.settings.mealSlots.join(", ")}
            onChange={(e) =>
              updateSettings({
                mealSlots: e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
              })
            }
            className="bg-bg-subtle rounded-xl px-3 py-2.5 outline-none w-full"
          />
        </Card>

        <Card>
          <SectionTitle title="Theme" />
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => updateSettings({ theme: "dark" })}
              className={`h-14 rounded-xl flex items-center justify-center gap-2 border ${
                data.settings.theme === "dark"
                  ? "bg-accent text-black border-accent font-semibold"
                  : "bg-bg-subtle border-bg-subtle"
              }`}
            >
              <Moon size={18} /> Dark
            </button>
            <button
              onClick={() => updateSettings({ theme: "light" })}
              className={`h-14 rounded-xl flex items-center justify-center gap-2 border ${
                data.settings.theme === "light"
                  ? "bg-accent text-black border-accent font-semibold"
                  : "bg-bg-subtle border-bg-subtle"
              }`}
            >
              <Sun size={18} /> Light
            </button>
          </div>
        </Card>

        <Card>
          <SectionTitle title="Backup" subtitle="Stored only on this device" />
          <div className="space-y-2">
            <button
              disabled={busy}
              onClick={exportJson}
              className="w-full h-12 rounded-xl bg-accent-info text-black font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Download size={16} /> Export all data (JSON)
            </button>
            <label className="w-full h-12 rounded-xl bg-bg-subtle font-semibold flex items-center justify-center gap-2 cursor-pointer">
              <Upload size={16} /> Import from JSON
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) importJson(f);
                }}
                className="hidden"
              />
            </label>
          </div>
        </Card>

        <button
          onClick={reset}
          className="w-full h-12 rounded-xl bg-accent-danger/15 text-accent-danger font-semibold flex items-center justify-center gap-2"
        >
          <RotateCcw size={16} /> Reset all data
        </button>

        <div className="text-center text-[11px] text-ink-faint pb-2">
          MyGym v0.1 · No accounts · No tracking
        </div>
      </div>
    </>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-dim">{title}</h2>
      {subtitle && <p className="text-[11px] text-ink-faint">{subtitle}</p>}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wide text-ink-dim">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function Num({
  label,
  value,
  onChange,
  step = 1
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
}) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wide text-ink-dim">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="mt-1 w-full bg-bg-subtle rounded-xl px-3 py-2.5 outline-none tabular-nums"
      />
    </label>
  );
}
