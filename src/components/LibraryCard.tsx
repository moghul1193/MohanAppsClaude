"use client";

import { ExternalLink, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import type { LibraryItem } from "@/types";
import { extractYouTubeId, youtubeThumbnail } from "@/utils/youtube";

interface Props {
  item: LibraryItem;
  exerciseNames?: string[];
  onToggleFavorite?: () => void;
  onDelete?: () => void;
}

export default function LibraryCard({ item, exerciseNames, onToggleFavorite, onDelete }: Props) {
  const ytId = extractYouTubeId(item.url);
  const thumb = item.thumbnailUri || (ytId ? youtubeThumbnail(ytId) : null);
  return (
    <div className="bg-bg-card rounded-2xl border border-bg-subtle overflow-hidden">
      {thumb && (
        <Link href={`/more/library/${item.id}`} className="block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={thumb} alt="" className="w-full aspect-video object-cover bg-bg-subtle" />
        </Link>
      )}
      <div className="p-3">
        <div className="flex items-start gap-2">
          <Link href={`/more/library/${item.id}`} className="flex-1 min-w-0">
            <div className="font-semibold text-sm leading-snug line-clamp-2">{item.title}</div>
            <div className="text-[11px] text-ink-dim mt-1">
              {item.type}
              {exerciseNames && exerciseNames.length > 0 && (
                <> · {exerciseNames.slice(0, 2).join(", ")}{exerciseNames.length > 2 && ` +${exerciseNames.length - 2}`}</>
              )}
            </div>
          </Link>
          {onToggleFavorite && (
            <button onClick={onToggleFavorite} className="p-1.5" aria-label="Favorite">
              <Star
                size={16}
                className={item.isFavorite ? "fill-accent-warn text-accent-warn" : "text-ink-faint"}
              />
            </button>
          )}
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="p-1.5 text-ink-dim"
            aria-label="Open externally"
          >
            <ExternalLink size={16} />
          </a>
          {onDelete && (
            <button onClick={onDelete} className="p-1.5 text-ink-faint" aria-label="Delete">
              <Trash2 size={16} />
            </button>
          )}
        </div>
        {item.notes && <p className="mt-2 text-xs text-ink-dim line-clamp-2">{item.notes}</p>}
      </div>
    </div>
  );
}
