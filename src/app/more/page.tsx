"use client";

import Link from "next/link";
import { BookOpen, BarChart3, History, Settings, ChevronRight, Download } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { useApp } from "@/context/AppContext";

const items = [
  { href: "/more/library", icon: BookOpen, label: "Library", desc: "Tutorials & references" },
  { href: "/more/progress", icon: BarChart3, label: "Progress", desc: "Charts, PRs, adherence" },
  { href: "/more/history", icon: History, label: "Workout History", desc: "Past sessions" },
  { href: "/more/settings", icon: Settings, label: "Settings", desc: "Targets, theme, backup" }
];

export default function MorePage() {
  const { data } = useApp();
  return (
    <>
      <AppHeader title="More" subtitle={`Hi, ${data.profile.name}`} />
      <div className="p-4 space-y-3">
        <ul className="space-y-2">
          {items.map((it) => {
            const Icon = it.icon;
            return (
              <li key={it.href}>
                <Link
                  href={it.href}
                  className="flex items-center gap-3 bg-bg-card rounded-2xl border border-bg-subtle px-4 py-3.5 active:bg-bg-subtle"
                >
                  <div className="w-10 h-10 rounded-xl bg-bg-subtle flex items-center justify-center">
                    <Icon size={20} className="text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm">{it.label}</div>
                    <div className="text-xs text-ink-dim">{it.desc}</div>
                  </div>
                  <ChevronRight size={18} className="text-ink-dim" />
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="pt-6 text-center text-[11px] text-ink-faint">
          MyGym · Personal · Local-only · No accounts
        </div>
      </div>
    </>
  );
}
