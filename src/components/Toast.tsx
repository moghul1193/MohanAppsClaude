"use client";

import { useEffect, useState } from "react";

interface ToastMsg {
  id: number;
  text: string;
  tone?: "info" | "success" | "warn";
}

let nextId = 1;
const listeners = new Set<(msgs: ToastMsg[]) => void>();
let queue: ToastMsg[] = [];

function emit() {
  for (const l of listeners) l([...queue]);
}

export function showToast(text: string, tone: ToastMsg["tone"] = "success") {
  const msg: ToastMsg = { id: nextId++, text, tone };
  queue.push(msg);
  emit();
  setTimeout(() => {
    queue = queue.filter((m) => m.id !== msg.id);
    emit();
  }, 3200);
}

export default function ToastHost() {
  const [msgs, setMsgs] = useState<ToastMsg[]>([]);
  useEffect(() => {
    const fn = (m: ToastMsg[]) => setMsgs(m);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return (
    <div className="fixed bottom-24 inset-x-0 z-50 flex flex-col items-center gap-2 pointer-events-none">
      {msgs.map((m) => (
        <div
          key={m.id}
          className={`pointer-events-auto px-4 py-2 rounded-full text-sm shadow-lg border ${
            m.tone === "success"
              ? "bg-accent text-black border-accent"
              : m.tone === "warn"
              ? "bg-accent-warn text-black border-accent-warn"
              : "bg-bg-card text-ink border-bg-subtle"
          }`}
        >
          {m.text}
        </div>
      ))}
    </div>
  );
}
