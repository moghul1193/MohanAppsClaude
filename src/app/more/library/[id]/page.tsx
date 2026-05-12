"use client";

import { use } from "react";
import Link from "next/link";
import { ExternalLink, Star, Trash2 } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/Card";
import { useApp } from "@/context/AppContext";
import { useRouter } from "next/navigation";
import { extractYouTubeId, youtubeEmbedUrl } from "@/utils/youtube";
import { fmtDate } from "@/utils/dateHelpers";

export default function LibraryItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data, deleteLibraryItem, toggleFavoriteLibrary } = useApp();
  const item = data.library.find((l) => l.id === id);

  if (!item) {
    return (
      <>
        <AppHeader title="Not found" back />
        <div className="p-4">
          <Link href="/more/library" className="text-accent">Back to library</Link>
        </div>
      </>
    );
  }

  const ytId = extractYouTubeId(item.url);
  const exerciseNames = item.exerciseIds
    .map((eid) => {
      for (const d of data.plan) {
        const ex = d.exercises.find((e) => e.id === eid);
        if (ex) return ex.name;
      }
      return null;
    })
    .filter(Boolean) as string[];

  function remove() {
    if (!confirm("Delete this item?")) return;
    deleteLibraryItem(id);
    router.replace("/more/library");
  }

  return (
    <>
      <AppHeader
        title={item.title}
        back
        right={
          <button
            onClick={() => toggleFavoriteLibrary(id)}
            className="p-2 rounded-lg active:bg-bg-subtle"
            aria-label="Favorite"
          >
            <Star
              size={20}
              className={item.isFavorite ? "fill-accent-warn text-accent-warn" : "text-ink-faint"}
            />
          </button>
        }
      />
      <div className="p-4 space-y-4">
        {ytId ? (
          <div className="aspect-video rounded-2xl overflow-hidden bg-black">
            <iframe
              src={youtubeEmbedUrl(ytId)}
              title={item.title}
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        ) : (
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 h-14 rounded-2xl bg-accent text-black font-semibold"
          >
            Open link <ExternalLink size={18} />
          </a>
        )}

        <Card>
          <div className="text-xs uppercase tracking-wide text-ink-dim mb-1">Type</div>
          <div className="text-sm">{item.type}</div>
        </Card>

        {exerciseNames.length > 0 && (
          <Card>
            <div className="text-xs uppercase tracking-wide text-ink-dim mb-2">Linked exercises</div>
            <div className="flex flex-wrap gap-2">
              {exerciseNames.map((name) => (
                <span
                  key={name}
                  className="px-2.5 py-1 rounded-full text-[11px] bg-bg-subtle text-ink"
                >
                  {name}
                </span>
              ))}
            </div>
          </Card>
        )}

        {item.notes && (
          <Card>
            <div className="text-xs uppercase tracking-wide text-ink-dim mb-1">Notes</div>
            <p className="text-sm whitespace-pre-wrap">{item.notes}</p>
          </Card>
        )}

        <div className="text-[11px] text-ink-faint text-center">
          Added {fmtDate(item.dateAdded.slice(0, 10), "MMM d, yyyy")}
        </div>

        <button
          onClick={remove}
          className="w-full h-12 rounded-xl bg-accent-danger/15 text-accent-danger font-semibold flex items-center justify-center gap-2"
        >
          <Trash2 size={16} /> Delete resource
        </button>
      </div>
    </>
  );
}
