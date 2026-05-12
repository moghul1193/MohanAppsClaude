import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-bg-card rounded-2xl p-4 border border-bg-subtle ${className}`}>{children}</div>
  );
}
