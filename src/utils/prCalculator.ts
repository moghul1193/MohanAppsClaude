import type { Session, SessionExercise } from "@/types";

export interface PRRecord {
  exerciseId: string;
  name: string;
  weight: number;
  reps: number;
  date: string;
}

export function bestSetForExercise(sessions: Session[], exerciseId: string): PRRecord | null {
  let best: PRRecord | null = null;
  for (const s of sessions) {
    const ex = s.exercises.find((e) => e.exerciseId === exerciseId);
    if (!ex) continue;
    for (const set of ex.sets) {
      if (!set.completed) continue;
      if (!best || set.weight > best.weight || (set.weight === best.weight && set.reps > best.reps)) {
        best = { exerciseId, name: ex.name, weight: set.weight, reps: set.reps, date: s.date };
      }
    }
  }
  return best;
}

export function lastSessionForExercise(
  sessions: Session[],
  exerciseId: string,
  excludeSessionId?: string
): SessionExercise | null {
  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date));
  for (const s of sorted) {
    if (excludeSessionId && s.id === excludeSessionId) continue;
    const ex = s.exercises.find((e) => e.exerciseId === exerciseId);
    if (ex && ex.sets.some((st) => st.completed)) return ex;
  }
  return null;
}

export function isNewPR(sessions: Session[], exerciseId: string, weight: number, reps: number): boolean {
  const best = bestSetForExercise(sessions, exerciseId);
  if (!best) return weight > 0;
  if (weight > best.weight) return true;
  if (weight === best.weight && reps > best.reps) return true;
  return false;
}

export function totalVolumeForSession(s: Session): number {
  let total = 0;
  for (const ex of s.exercises) {
    for (const set of ex.sets) {
      if (set.completed) total += set.weight * set.reps;
    }
  }
  return total;
}
