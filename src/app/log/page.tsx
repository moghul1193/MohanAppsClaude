"use client";

import { Suspense } from "react";
import LogPage from "./LogPage";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-4 text-ink-dim">Loading…</div>}>
      <LogPage />
    </Suspense>
  );
}
