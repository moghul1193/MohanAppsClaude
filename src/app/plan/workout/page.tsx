"use client";

import { Suspense } from "react";
import WorkoutPlayer from "./WorkoutPlayer";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-4 text-ink-dim">Loading…</div>}>
      <WorkoutPlayer />
    </Suspense>
  );
}
