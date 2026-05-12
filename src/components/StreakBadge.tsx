import { Flame } from "lucide-react";

export default function StreakBadge({ days }: { days: number }) {
  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-warn/15 border border-accent-warn/30 text-accent-warn text-sm font-semibold">
      <Flame size={14} />
      {days} day{days === 1 ? "" : "s"}
    </div>
  );
}
