"use client";

import { useEffect } from "react";

/* Platform cards: gives the logo, title and text blocks the same min-height across the cards that share a row, so
   they line up while each card keeps its own height (opening Capabilities on one card does not stretch the others). */
export default function ProductRowSync({ selector }: { selector: string }) {
  useEffect(() => {
    const cards = () => Array.from(document.querySelectorAll<HTMLElement>(selector));
    const KEYS = ["logo", "title", "text"];
    let raf = 0;
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const list = cards();
        list.forEach((c) => KEYS.forEach((k) => c.querySelectorAll<HTMLElement>(`[data-sync="${k}"]`).forEach((e) => (e.style.minHeight = ""))));
        const rows = new Map<number, HTMLElement[]>();
        list.forEach((c) => {
          const top = Math.round(c.getBoundingClientRect().top + window.scrollY);
          const row = [...rows.keys()].find((t) => Math.abs(t - top) < 4) ?? top;
          rows.set(row, [...(rows.get(row) ?? []), c]);
        });
        rows.forEach((row) => {
          if (row.length < 2) return;
          KEYS.forEach((k) => {
            const els = row.map((c) => c.querySelector<HTMLElement>(`[data-sync="${k}"]`)).filter(Boolean) as HTMLElement[];
            const max = Math.max(...els.map((e) => e.getBoundingClientRect().height));
            els.forEach((e) => (e.style.minHeight = `${Math.ceil(max)}px`));
          });
        });
      });
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(document.documentElement);
    document.fonts?.ready.then(sync);
    window.addEventListener("load", sync);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("load", sync);
    };
  }, [selector]);
  return null;
}
