"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Plus, Database, Copy, Trash2 } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/Card";
import MacroProgressBar from "@/components/MacroProgressBar";
import WaterTracker from "@/components/WaterTracker";
import FoodPicker from "@/components/FoodPicker";
import { useApp } from "@/context/AppContext";
import { todayISO, fmtDate } from "@/utils/dateHelpers";
import { totalsForLog, totalsForMeal } from "@/utils/macroCalculator";

export default function DietPage() {
  const params = useSearchParams();
  const { data, addMealItem, removeMealItem, setWaterMl, copyYesterdayMeals, ensureDietLog } = useApp();
  const [date, setDate] = useState<string>(params.get("date") ?? todayISO());
  useEffect(() => {
    ensureDietLog(date);
  }, [date, ensureDietLog]);

  const log = data.dietLogs[date];
  const totals = totalsForLog(log);
  const targets = data.targets;
  const slots = log?.meals.map((m) => m.slot) ?? data.settings.mealSlots;

  const [pickerSlot, setPickerSlot] = useState<string | null>(null);

  return (
    <>
      <AppHeader
        title="Diet"
        subtitle={fmtDate(date, "EEEE, MMM d")}
        right={
          <Link
            href="/diet/foods"
            className="p-2 rounded-lg active:bg-bg-subtle text-ink"
            aria-label="Food database"
          >
            <Database size={20} />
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
          <div className="space-y-2.5">
            <MacroProgressBar
              label="Calories"
              current={totals.calories}
              target={targets.calories}
              unit=" kcal"
            />
            <MacroProgressBar
              label="Protein"
              current={totals.protein}
              target={targets.protein}
              unit="g"
              accent="blue"
            />
            <div className="grid grid-cols-2 gap-3">
              <MacroProgressBar
                label="Carbs"
                current={totals.carbs}
                target={targets.carbs}
                unit="g"
                accent="orange"
              />
              <MacroProgressBar
                label="Fat"
                current={totals.fat}
                target={targets.fat}
                unit="g"
                accent="orange"
              />
            </div>
          </div>
        </Card>

        <Card>
          <WaterTracker
            ml={log?.waterMl ?? 0}
            targetMl={targets.waterMl}
            onChange={(v) => setWaterMl(date, v)}
          />
        </Card>

        <ul className="space-y-3">
          {slots.map((slot) => {
            const meal = log?.meals.find((m) => m.slot === slot);
            const items = meal?.items ?? [];
            const mealTotals = totalsForMeal(items);
            return (
              <li key={slot}>
                <Card>
                  <div className="flex items-baseline justify-between mb-2">
                    <h3 className="text-base font-semibold">
                      {slot}
                      <span className="text-xs text-ink-dim font-normal ml-2">
                        {mealTotals.calories} kcal · {mealTotals.protein}g P
                      </span>
                    </h3>
                    <button
                      onClick={() => setPickerSlot(slot)}
                      className="text-xs font-semibold text-accent flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent/10"
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                  {items.length === 0 ? (
                    <p className="text-xs text-ink-dim">No items yet.</p>
                  ) : (
                    <ul className="divide-y divide-bg-subtle">
                      {items.map((it, i) => (
                        <li key={i} className="py-2 flex items-start gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{it.foodName}</div>
                            <div className="text-[11px] text-ink-dim">
                              {it.quantity} · {it.calories} kcal · {it.protein}g P
                            </div>
                          </div>
                          <button
                            onClick={() => removeMealItem(date, slot, i)}
                            className="p-1.5 text-ink-faint"
                            aria-label="Remove"
                          >
                            <Trash2 size={14} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>

        <button
          onClick={() => copyYesterdayMeals(date)}
          className="w-full h-12 rounded-xl bg-bg-card border border-bg-subtle text-sm font-semibold flex items-center justify-center gap-2"
        >
          <Copy size={16} /> Copy yesterday's meals
        </button>
      </div>

      <FoodPicker
        open={pickerSlot !== null}
        onClose={() => setPickerSlot(null)}
        onPick={(item) => {
          if (pickerSlot) addMealItem(date, pickerSlot, item);
        }}
        slot={pickerSlot ?? ""}
      />
    </>
  );
}
