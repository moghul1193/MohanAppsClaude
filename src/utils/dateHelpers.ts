import { format, parseISO, startOfDay, addDays, subDays, differenceInCalendarDays } from "date-fns";

export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function fmtDate(iso: string, pattern = "EEE, MMM d"): string {
  if (!iso) return "";
  const d = iso.length === 10 ? parseISO(iso + "T00:00:00") : parseISO(iso);
  return format(d, pattern);
}

export function shortDay(iso: string): string {
  return fmtDate(iso, "EEE");
}

export function isToday(iso: string): boolean {
  return iso.slice(0, 10) === todayISO();
}

export function rangeOfDays(endISO: string, count: number): string[] {
  const end = parseISO(endISO + "T00:00:00");
  const out: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    out.push(format(subDays(end, i), "yyyy-MM-dd"));
  }
  return out;
}

export function addDaysISO(iso: string, days: number): string {
  return format(addDays(parseISO(iso + "T00:00:00"), days), "yyyy-MM-dd");
}

export { startOfDay, parseISO, format, differenceInCalendarDays };
