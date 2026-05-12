"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Dumbbell, UtensilsCrossed, Notebook, MoreHorizontal } from "lucide-react";

const tabs = [
  { href: "/", label: "Home", icon: Home, match: (p: string) => p === "/" },
  { href: "/plan", label: "Plan", icon: Dumbbell, match: (p: string) => p.startsWith("/plan") },
  { href: "/diet", label: "Diet", icon: UtensilsCrossed, match: (p: string) => p.startsWith("/diet") },
  { href: "/log", label: "Log", icon: Notebook, match: (p: string) => p.startsWith("/log") },
  { href: "/more", label: "More", icon: MoreHorizontal, match: (p: string) => p.startsWith("/more") }
];

export default function BottomNav() {
  const pathname = usePathname() ?? "/";
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-bg-subtle bg-bg/90 backdrop-blur safe-pb">
      <ul className="mx-auto max-w-md grid grid-cols-5">
        {tabs.map((t) => {
          const active = t.match(pathname);
          const Icon = t.icon;
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] ${
                  active ? "text-accent" : "text-ink-dim"
                }`}
              >
                <Icon size={22} strokeWidth={active ? 2.4 : 1.8} />
                <span className={active ? "font-semibold" : ""}>{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
