import type { Session } from "@/types";
import { todayISO, addDaysISO } from "./dateHelpers";

// Current streak: consecutive days (including today or yesterday) with at least one workout.
export function currentStreak(sessions: Session[]): number {
  if (sessions.length === 0) return 0;
  const dayKeys = new Set(sessions.map((s) => s.date.slice(0, 10)));
  // start from today; if today missing, start from yesterday so a streak isn't broken mid-day
  let cursor = todayISO();
  if (!dayKeys.has(cursor)) cursor = addDaysISO(cursor, -1);
  let streak = 0;
  while (dayKeys.has(cursor)) {
    streak += 1;
    cursor = addDaysISO(cursor, -1);
  }
  return streak;
}

export function longestStreak(sessions: Session[]): number {
  if (sessions.length === 0) return 0;
  const sorted = Array.from(new Set(sessions.map((s) => s.date.slice(0, 10)))).sort();
  let best = 1;
  let curr = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === addDaysISO(sorted[i - 1], 1)) {
      curr += 1;
      best = Math.max(best, curr);
    } else {
      curr = 1;
    }
  }
  return best;
}

export function workoutsThisWeek(sessions: Session[]): number {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - 6);
  start.setHours(0, 0, 0, 0);
  return sessions.filter((s) => new Date(s.date) >= start).length;
}
