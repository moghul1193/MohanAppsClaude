"use client";

import { Suspense } from "react";
import DietPage from "./DietPage";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-4 text-ink-dim">Loading…</div>}>
      <DietPage />
    </Suspense>
  );
}
