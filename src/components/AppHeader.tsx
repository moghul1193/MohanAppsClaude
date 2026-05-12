"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

interface Props {
  title: string;
  subtitle?: string;
  back?: boolean;
  right?: ReactNode;
}

export default function AppHeader({ title, subtitle, back, right }: Props) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-30 bg-bg/95 backdrop-blur border-b border-bg-subtle safe-pt">
      <div className="flex items-center gap-2 px-4 py-3">
        {back && (
          <button
            type="button"
            onClick={() => router.back()}
            className="p-2 -ml-2 rounded-lg active:bg-bg-subtle text-ink"
            aria-label="Back"
          >
            <ChevronLeft size={22} />
          </button>
        )}
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-semibold tracking-tight truncate">{title}</h1>
          {subtitle && <p className="text-xs text-ink-dim truncate">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  );
}
