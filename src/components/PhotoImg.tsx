"use client";

import { useEffect, useState } from "react";
import { getPhoto } from "@/storage/storage";

interface Props {
  photoId: string;
  className?: string;
  alt?: string;
}

export default function PhotoImg({ photoId, className, alt }: Props) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    let url: string | null = null;
    getPhoto(photoId).then((blob) => {
      if (!active || !blob) return;
      url = URL.createObjectURL(blob);
      setSrc(url);
    });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [photoId]);
  if (!src) return <div className={`bg-bg-subtle ${className ?? ""}`} aria-hidden="true" />;
  return <img src={src} alt={alt ?? "Progress photo"} className={className} />;
}
