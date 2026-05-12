"use client";

import { useEffect, useState } from "react";
import { X, Share } from "lucide-react";

const KEY = "@mygym/install-dismissed-v1";

export default function InstallPrompt() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem(KEY)) return;
    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // @ts-expect-error iOS Safari only
      window.navigator.standalone === true;
    if (isIos && !isStandalone) {
      const t = setTimeout(() => setShow(true), 2000);
      return () => clearTimeout(t);
    }
  }, []);

  if (!show) return null;
  return (
    <div className="fixed bottom-24 inset-x-2 z-40 bg-bg-card border border-bg-subtle rounded-2xl shadow-xl p-3 flex items-start gap-3 safe-pb">
      <div className="flex-1 text-sm">
        <div className="font-semibold mb-0.5">Install MyGym</div>
        <div className="text-ink-dim text-xs leading-snug">
          Tap <Share size={13} className="inline -mt-0.5" /> Share, then{" "}
          <span className="text-ink">Add to Home Screen</span> to use offline.
        </div>
      </div>
      <button
        onClick={() => {
          localStorage.setItem(KEY, "1");
          setShow(false);
        }}
        className="p-1.5 text-ink-dim"
        aria-label="Dismiss"
      >
        <X size={16} />
      </button>
    </div>
  );
}
