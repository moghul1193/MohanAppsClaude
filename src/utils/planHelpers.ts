import type { Day, Session } from "@/types";
import { todayISO } from "./dateHelpers";

export function suggestNextDay(plan: Day[], sessions: Session[]): Day {
  if (plan.length === 0) throw new Error("Plan is empty");
  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date));
  const today = todayISO();
  // If a session exists for today, suggest THAT day (so they continue)
  const todays = sorted.find((s) => s.date.slice(0, 10) === today);
  if (todays) {
    const d = plan.find((p) => p.dayNumber === todays.dayNumber);
    if (d) return d;
  }
  if (sorted.length === 0) return plan[0];
  const lastDay = sorted[0].dayNumber;
  const lastIdx = plan.findIndex((d) => d.dayNumber === lastDay);
  if (lastIdx < 0) return plan[0];
  return plan[(lastIdx + 1) % plan.length];
}
