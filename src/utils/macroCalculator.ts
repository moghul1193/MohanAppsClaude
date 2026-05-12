import type { DietLog } from "@/types";

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export function totalsForLog(log: DietLog | undefined): MacroTotals {
  if (!log) return { calories: 0, protein: 0, carbs: 0, fat: 0 };
  let c = 0, p = 0, cb = 0, f = 0;
  for (const meal of log.meals) {
    for (const item of meal.items) {
      c += item.calories;
      p += item.protein;
      cb += item.carbs;
      f += item.fat;
    }
  }
  return {
    calories: Math.round(c),
    protein: Math.round(p * 10) / 10,
    carbs: Math.round(cb * 10) / 10,
    fat: Math.round(f * 10) / 10
  };
}

export function totalsForMeal(items: { calories: number; protein: number; carbs: number; fat: number }[]): MacroTotals {
  let c = 0, p = 0, cb = 0, f = 0;
  for (const i of items) {
    c += i.calories; p += i.protein; cb += i.carbs; f += i.fat;
  }
  return {
    calories: Math.round(c),
    protein: Math.round(p * 10) / 10,
    carbs: Math.round(cb * 10) / 10,
    fat: Math.round(f * 10) / 10
  };
}
