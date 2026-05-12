"use client";

import { Plus, Search, Star, X } from "lucide-react";
import { useMemo, useState } from "react";
import BottomSheet from "./BottomSheet";
import { useApp } from "@/context/AppContext";
import type { FoodItem, MealItem } from "@/types";
import { uid } from "@/utils/uid";

interface Props {
  open: boolean;
  onClose: () => void;
  onPick: (item: MealItem) => void;
  slot: string;
}

export default function FoodPicker({ open, onClose, onPick, slot }: Props) {
  const { data, upsertFood, toggleFavoriteFood } = useApp();
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [pendingFood, setPendingFood] = useState<FoodItem | null>(null);
  const [quantity, setQuantity] = useState("");

  // New food draft state
  const [nf, setNf] = useState({
    name: "",
    defaultQuantity: "1 serving",
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [...data.foods].sort((a, b) => {
      if (!!a.isFavorite !== !!b.isFavorite) return a.isFavorite ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    return q ? all.filter((f) => f.name.toLowerCase().includes(q)) : all;
  }, [data.foods, query]);

  function pick(food: FoodItem) {
    setPendingFood(food);
    setQuantity(food.defaultQuantity);
  }

  function confirm() {
    if (!pendingFood) return;
    const item: MealItem = {
      foodId: pendingFood.id,
      foodName: pendingFood.name,
      quantity: quantity || pendingFood.defaultQuantity,
      calories: pendingFood.calories,
      protein: pendingFood.protein,
      carbs: pendingFood.carbs,
      fat: pendingFood.fat
    };
    onPick(item);
    setPendingFood(null);
    setQuantity("");
    setQuery("");
    onClose();
  }

  function saveNewFood() {
    if (!nf.name.trim()) return;
    const food: FoodItem = {
      id: uid("f"),
      name: nf.name.trim(),
      defaultQuantity: nf.defaultQuantity || "1 serving",
      calories: Math.max(0, nf.calories),
      protein: Math.max(0, nf.protein),
      carbs: Math.max(0, nf.carbs),
      fat: Math.max(0, nf.fat)
    };
    upsertFood(food);
    pick(food);
    setAdding(false);
    setNf({ name: "", defaultQuantity: "1 serving", calories: 0, protein: 0, carbs: 0, fat: 0 });
  }

  return (
    <BottomSheet open={open} onClose={onClose} title={`Add to ${slot}`}>
      {pendingFood ? (
        <div className="space-y-4">
          <div className="bg-bg-subtle rounded-2xl p-3">
            <div className="font-semibold">{pendingFood.name}</div>
            <div className="text-xs text-ink-dim mt-1">
              {pendingFood.calories} kcal · {pendingFood.protein}g P · {pendingFood.carbs}g C · {pendingFood.fat}g F
            </div>
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-ink-dim">Quantity (note)</label>
            <input
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="mt-1 w-full bg-bg-subtle rounded-xl px-3 py-2.5 text-base outline-none border border-bg-subtle focus:border-accent"
              placeholder={pendingFood.defaultQuantity}
            />
            <p className="text-[11px] text-ink-faint mt-1">
              Macros are saved as-is. Adjust calories if your portion is bigger.
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setPendingFood(null)} className="flex-1 h-12 rounded-xl bg-bg-subtle">
              Back
            </button>
            <button onClick={confirm} className="flex-1 h-12 rounded-xl bg-accent text-black font-semibold">
              Add
            </button>
          </div>
        </div>
      ) : adding ? (
        <div className="space-y-3">
          <Field label="Name">
            <input
              value={nf.name}
              onChange={(e) => setNf({ ...nf, name: e.target.value })}
              placeholder="e.g. Methi paratha"
              className="bg-bg-subtle rounded-xl px-3 py-2.5 outline-none w-full"
            />
          </Field>
          <Field label="Default quantity">
            <input
              value={nf.defaultQuantity}
              onChange={(e) => setNf({ ...nf, defaultQuantity: e.target.value })}
              className="bg-bg-subtle rounded-xl px-3 py-2.5 outline-none w-full"
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <NumField label="Calories" value={nf.calories} onChange={(v) => setNf({ ...nf, calories: v })} />
            <NumField label="Protein (g)" value={nf.protein} onChange={(v) => setNf({ ...nf, protein: v })} />
            <NumField label="Carbs (g)" value={nf.carbs} onChange={(v) => setNf({ ...nf, carbs: v })} />
            <NumField label="Fat (g)" value={nf.fat} onChange={(v) => setNf({ ...nf, fat: v })} />
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={() => setAdding(false)} className="flex-1 h-12 rounded-xl bg-bg-subtle">
              Cancel
            </button>
            <button
              onClick={saveNewFood}
              disabled={!nf.name.trim()}
              className="flex-1 h-12 rounded-xl bg-accent text-black font-semibold disabled:opacity-50"
            >
              Save & add
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-dim" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search foods…"
              className="w-full bg-bg-subtle rounded-xl pl-9 pr-9 py-2.5 outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-dim"
                aria-label="Clear"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <button
            onClick={() => setAdding(true)}
            className="w-full h-11 rounded-xl bg-bg-subtle border border-dashed border-ink-faint text-ink-dim flex items-center justify-center gap-2 text-sm"
          >
            <Plus size={16} /> New food
          </button>
          <ul className="divide-y divide-bg-subtle max-h-[50dvh] overflow-y-auto -mx-1">
            {filtered.map((f) => (
              <li key={f.id} className="px-1">
                <div className="flex items-center gap-2 py-2.5">
                  <button onClick={() => pick(f)} className="flex-1 text-left">
                    <div className="font-medium">{f.name}</div>
                    <div className="text-[11px] text-ink-dim">
                      {f.defaultQuantity} · {f.calories} kcal · {f.protein}g P
                    </div>
                  </button>
                  <button
                    onClick={() => toggleFavoriteFood(f.id)}
                    className="p-2"
                    aria-label="Toggle favorite"
                  >
                    <Star
                      size={16}
                      className={f.isFavorite ? "fill-accent-warn text-accent-warn" : "text-ink-faint"}
                    />
                  </button>
                </div>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="text-center py-6 text-ink-dim text-sm">No matches.</li>
            )}
          </ul>
        </div>
      )}
    </BottomSheet>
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
