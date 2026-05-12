"use client";

import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { fmtDate } from "@/utils/dateHelpers";

interface Props {
  data: { date: string; kg: number }[];
}

export default function WeightChart({ data }: Props) {
  if (data.length === 0) {
    return <div className="text-sm text-ink-dim text-center py-8">No weight logged yet.</div>;
  }
  const fmt = data.map((d) => ({ ...d, label: fmtDate(d.date, "MMM d") }));
  const min = Math.min(...data.map((d) => d.kg));
  const max = Math.max(...data.map((d) => d.kg));
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={fmt} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
          <XAxis dataKey="label" tick={{ fill: "#a1a1aa", fontSize: 10 }} stroke="#52525b" />
          <YAxis
            domain={[Math.floor(min - 1), Math.ceil(max + 1)]}
            tick={{ fill: "#a1a1aa", fontSize: 10 }}
            stroke="#52525b"
            width={32}
          />
          <Tooltip
            contentStyle={{ background: "#161618", border: "1px solid #1f1f22", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "#a1a1aa" }}
            formatter={(v: number) => [`${v} kg`, "Weight"]}
          />
          <Line
            type="monotone"
            dataKey="kg"
            stroke="#22c55e"
            strokeWidth={2.4}
            dot={{ r: 3, fill: "#22c55e" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
