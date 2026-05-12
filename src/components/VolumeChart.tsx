"use client";

import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";

interface Props {
  data: { week: string; volume: number }[];
}

export default function VolumeChart({ data }: Props) {
  if (data.length === 0) {
    return <div className="text-sm text-ink-dim text-center py-8">No workouts logged yet.</div>;
  }
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
          <XAxis dataKey="week" tick={{ fill: "#a1a1aa", fontSize: 10 }} stroke="#52525b" />
          <YAxis tick={{ fill: "#a1a1aa", fontSize: 10 }} stroke="#52525b" width={40} />
          <Tooltip
            contentStyle={{ background: "#161618", border: "1px solid #1f1f22", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "#a1a1aa" }}
            formatter={(v: number) => [`${Math.round(v)} kg`, "Volume"]}
          />
          <Bar dataKey="volume" fill="#38bdf8" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
