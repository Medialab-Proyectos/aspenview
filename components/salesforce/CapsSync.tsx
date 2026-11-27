"use client";

import { useEffect } from "react";

/* Excel W/C 23 Nov #95: the platform cards share their rows, so "Capabilities" opens and closes on all four
   together; opening only one would leave blank space in the others. */
export default function CapsSync({ selector }: { selector: string }) {
  useEffect(() => {
    const all = () => Array.from(document.querySelectorAll<HTMLDetailsElement>(selector));
    let syncing = false;
    const onToggle = (e: Event) => {
      if (syncing) return;
      const open = (e.currentTarget as HTMLDetailsElement).open;
      syncing = true;
      all().forEach((d) => {
        if (d.open !== open) d.open = open;
      });
      /* toggle events fire async; release the guard after they have been dispatched */
      window.setTimeout(() => (syncing = false), 0);
    };
    const els = all();
    els.forEach((d) => d.addEventListener("toggle", onToggle));
    return () => els.forEach((d) => d.removeEventListener("toggle", onToggle));
  }, [selector]);
  return null;
}
