"use client";

import { useState } from "react";
import { Plus, Search, Star, Trash2, X } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import BottomSheet from "@/components/BottomSheet";
import { useApp } from "@/context/AppContext";
import { uid } from "@/utils/uid";
import type { FoodItem } from "@/types";
import { showToast } from "@/components/Toast";

const empty: FoodItem = {
  id: "",
  name: "",
  defaultQuantity: "1 serving",
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0
};

export default function FoodDatabasePage() {
  const { data, upsertFood, deleteFood, toggleFavoriteFood } = useApp();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<FoodItem | null>(null);

  const filtered = [...data.foods]
    .sort((a, b) => {
      if (!!a.isFavorite !== !!b.isFavorite) return a.isFavorite ? -1 : 1;
      return a.name.localeCompare(b.name);
    })
    .filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase()));

  function startNew() {
    setEditing({ ...empty, id: uid("f") });
  }

  function save() {
    if (!editing || !editing.name.trim()) return;
    upsertFood(editing);
    showToast("Saved", "success");
    setEditing(null);
  }

  function remove(id: string) {
    if (!confirm("Delete this food?")) return;
    deleteFood(id);
  }

  return (
    <>
      <AppHeader
        title="Food Database"
        subtitle={`${data.foods.length} items`}
        back
        right={
          <button
            onClick={startNew}
            className="p-2 rounded-lg text-accent active:bg-bg-subtle"
            aria-label="Add food"
          >
            <Plus size={22} />
          </button>
        }
      />
      <div className="p-4 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-dim" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search foods…"
            className="w-full bg-bg-subtle rounded-xl pl-9 pr-9 py-2.5 outline-none"
          />
          {q && (
            <button
              onClick={() => setQ("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-dim"
              aria-label="Clear"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <ul className="divide-y divide-bg-subtle">
          {filtered.map((f) => (
            <li key={f.id} className="py-2 flex items-center gap-2">
              <button onClick={() => setEditing(f)} className="flex-1 text-left">
                <div className="font-medium text-sm">{f.name}</div>
                <div className="text-[11px] text-ink-dim">
                  {f.defaultQuantity} · {f.calories} kcal · {f.protein}g P · {f.carbs}g C · {f.fat}g F
                </div>
              </button>
              <button onClick={() => toggleFavoriteFood(f.id)} className="p-2" aria-label="Favorite">
                <Star
                  size={16}
                  className={f.isFavorite ? "fill-accent-warn text-accent-warn" : "text-ink-faint"}
                />
              </button>
              <button onClick={() => remove(f.id)} className="p-2 text-ink-faint" aria-label="Delete">
                <Trash2 size={16} />
              </button>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="text-center py-10 text-ink-dim text-sm">No foods.</li>
          )}
        </ul>
      </div>

      <BottomSheet
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing && data.foods.some((f) => f.id === editing.id) ? "Edit food" : "New food"}
      >
        {editing && (
          <div className="space-y-3">
            <Field label="Name">
              <input
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="bg-bg-subtle rounded-xl px-3 py-2.5 outline-none w-full"
                placeholder="e.g. Methi paratha"
              />
            </Field>
            <Field label="Default quantity">
              <input
                value={editing.defaultQuantity}
                onChange={(e) => setEditing({ ...editing, defaultQuantity: e.target.value })}
                className="bg-bg-subtle rounded-xl px-3 py-2.5 outline-none w-full"
              />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <NumField
                label="Calories"
                value={editing.calories}
                onChange={(v) => setEditing({ ...editing, calories: v })}
              />
              <NumField
                label="Protein (g)"
                value={editing.protein}
                onChange={(v) => setEditing({ ...editing, protein: v })}
              />
              <NumField
                label="Carbs (g)"
                value={editing.carbs}
                onChange={(v) => setEditing({ ...editing, carbs: v })}
              />
              <NumField
                label="Fat (g)"
                value={editing.fat}
                onChange={(v) => setEditing({ ...editing, fat: v })}
              />
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={() => setEditing(null)} className="flex-1 h-12 rounded-xl bg-bg-subtle">
                Cancel
              </button>
              <button
                onClick={save}
                disabled={!editing.name.trim()}
                className="flex-1 h-12 rounded-xl bg-accent text-black font-semibold disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </>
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

function NumField({
  label,
  value,
  onChange
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wide text-ink-dim">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="mt-1 w-full bg-bg-subtle rounded-xl px-3 py-2.5 outline-none tabular-nums"
      />
    </label>
  );
}
