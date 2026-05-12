"use client";

import { useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import LibraryCard from "@/components/LibraryCard";
import BottomSheet from "@/components/BottomSheet";
import { useApp } from "@/context/AppContext";
import { uid } from "@/utils/uid";
import type { LibraryItem, LibraryType } from "@/types";
import { showToast } from "@/components/Toast";

const TYPES: (LibraryType | "All")[] = ["All", "Video", "Form Tutorial", "Article", "Stretch", "Other"];

const blank = (): LibraryItem => ({
  id: uid("lib"),
  title: "",
  url: "",
  type: "Video",
  exerciseIds: [],
  notes: "",
  dateAdded: new Date().toISOString()
});

export default function LibraryPage() {
  const { data, upsertLibraryItem, deleteLibraryItem, toggleFavoriteLibrary } = useApp();
  const [filter, setFilter] = useState<(typeof TYPES)[number]>("All");
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState<LibraryItem | null>(null);

  const exerciseLookup = useMemo(() => {
    const m = new Map<string, string>();
    for (const d of data.plan) for (const ex of d.exercises) m.set(ex.id, ex.name);
    return m;
  }, [data.plan]);

  const items = [...data.library].sort((a, b) => {
    if (!!a.isFavorite !== !!b.isFavorite) return a.isFavorite ? -1 : 1;
    return b.dateAdded.localeCompare(a.dateAdded);
  });

  const filtered = items.filter((it) => {
    if (filter !== "All" && it.type !== filter) return false;
    if (q.trim() && !it.title.toLowerCase().includes(q.trim().toLowerCase())) return false;
    return true;
  });

  function save() {
    if (!draft || !draft.title.trim() || !draft.url.trim()) return;
    upsertLibraryItem(draft);
    setDraft(null);
    showToast("Added to library", "success");
  }

  function remove(id: string) {
    if (!confirm("Delete this item?")) return;
    deleteLibraryItem(id);
  }

  function toggleExercise(exId: string) {
    if (!draft) return;
    const has = draft.exerciseIds.includes(exId);
    setDraft({
      ...draft,
      exerciseIds: has ? draft.exerciseIds.filter((i) => i !== exId) : [...draft.exerciseIds, exId]
    });
  }

  return (
    <>
      <AppHeader
        title="Learning Library"
        subtitle={`${data.library.length} resources`}
        back
        right={
          <button
            onClick={() => setDraft(blank())}
            className="p-2 rounded-lg text-accent active:bg-bg-subtle"
            aria-label="Add"
          >
            <Plus size={22} />
          </button>
        }
      />
      <div className="p-4 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-dim" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title…"
            className="w-full bg-bg-subtle rounded-xl pl-9 pr-9 py-2.5 outline-none"
          />
          {q && (
            <button onClick={() => setQ("")} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-dim">
              <X size={16} />
            </button>
          )}
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                filter === t
                  ? "bg-accent text-black border-accent"
                  : "bg-bg-card text-ink-dim border-bg-subtle"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="text-center py-12 text-ink-dim text-sm">
            No resources. Tap + to add a YouTube link, article or note.
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-3">
            {filtered.map((it) => (
              <li key={it.id}>
                <LibraryCard
                  item={it}
                  exerciseNames={it.exerciseIds.map((id) => exerciseLookup.get(id) ?? id)}
                  onToggleFavorite={() => toggleFavoriteLibrary(it.id)}
                  onDelete={() => remove(it.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <BottomSheet open={draft !== null} onClose={() => setDraft(null)} title="Add resource">
        {draft && (
          <div className="space-y-3">
            <Field label="Title">
              <input
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="bg-bg-subtle rounded-xl px-3 py-2.5 outline-none w-full"
                placeholder="e.g. Squat depth tutorial"
              />
            </Field>
            <Field label="URL">
              <input
                value={draft.url}
                onChange={(e) => setDraft({ ...draft, url: e.target.value })}
                className="bg-bg-subtle rounded-xl px-3 py-2.5 outline-none w-full"
                placeholder="https://youtube.com/…"
                autoComplete="off"
                inputMode="url"
              />
            </Field>
            <Field label="Type">
              <div className="flex gap-2 flex-wrap">
                {(["Video", "Form Tutorial", "Article", "Stretch", "Other"] as LibraryType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDraft({ ...draft, type: t })}
                    className={`px-3 py-1.5 rounded-full text-xs border ${
                      draft.type === t
                        ? "bg-accent text-black border-accent font-semibold"
                        : "bg-bg-subtle text-ink-dim border-bg-subtle"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Linked exercises">
              <div className="flex gap-2 flex-wrap max-h-40 overflow-y-auto">
                {Array.from(exerciseLookup.entries()).map(([id, name]) => {
                  const on = draft.exerciseIds.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleExercise(id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] border ${
                        on
                          ? "bg-accent-info text-black border-accent-info font-semibold"
                          : "bg-bg-subtle text-ink-dim border-bg-subtle"
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </Field>
            <Field label="Notes (cues, key takeaways)">
              <textarea
                value={draft.notes ?? ""}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                rows={3}
                className="bg-bg-subtle rounded-xl px-3 py-2.5 outline-none w-full resize-none text-sm"
              />
            </Field>
            <div className="flex gap-2 pt-1">
              <button onClick={() => setDraft(null)} className="flex-1 h-12 rounded-xl bg-bg-subtle">
                Cancel
              </button>
              <button
                onClick={save}
                disabled={!draft.title.trim() || !draft.url.trim()}
                className="flex-1 h-12 rounded-xl bg-accent text-black font-semibold disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wide text-ink-dim">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
