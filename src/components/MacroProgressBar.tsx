interface Props {
  label: string;
  current: number;
  target: number;
  unit?: string;
  accent?: "green" | "blue" | "orange" | "red";
}

const colors = {
  green: "bg-accent",
  blue: "bg-accent-info",
  orange: "bg-accent-warn",
  red: "bg-accent-danger"
};

export default function MacroProgressBar({
  label,
  current,
  target,
  unit = "",
  accent = "green"
}: Props) {
  const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
  const over = current > target;
  const barColor = over ? "bg-accent-danger" : colors[accent];
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-ink-dim">{label}</span>
        <span className="font-semibold tabular-nums">
          {current}
          <span className="text-ink-dim font-normal"> / {target}{unit}</span>
        </span>
      </div>
      <div className="h-2 rounded-full bg-bg-subtle overflow-hidden">
        <div className={`h-full ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
