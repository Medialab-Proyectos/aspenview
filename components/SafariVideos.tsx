"use client";

import { useEffect } from "react";

/* Safari (macOS and every iOS browser, which are all WebKit) plays our VP9 WebM videos but ignores their alpha
   channel and paints it black (reported on iPhone, Dec 2026). For WebKit we swap each /videos/*.webm for an
   H.264 /videos/safari/*.mp4 already composited over the colour that sits behind that video on the page.
   Other browsers keep the transparent WebM. */
function isWebKitWithoutVp9Alpha() {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return true;
  return /Safari\//.test(ua) && !/Chrome\/|Chromium\/|Edg\/|OPR\/|Android/.test(ua);
}

function swap(v: HTMLVideoElement) {
  const src = v.getAttribute("src");
  if (!src || !src.startsWith("/videos/") || !src.endsWith(".webm") || v.dataset.safari) return;
  v.dataset.safari = "1";
  v.setAttribute("src", src.replace("/videos/", "/videos/safari/").replace(/\.webm$/, ".mp4"));
  if (v.autoplay) v.play().catch(() => {});
}

export default function SafariVideos() {
  useEffect(() => {
    if (!isWebKitWithoutVp9Alpha()) return;
    document.querySelectorAll("video").forEach(swap);
    const mo = new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === "attributes" && m.target instanceof HTMLVideoElement) {
          /* React re-set the original src: swap again */
          if ((m.target.getAttribute("src") || "").endsWith(".webm")) delete m.target.dataset.safari;
          swap(m.target);
        }
        m.addedNodes.forEach((n) => {
          if (n instanceof HTMLVideoElement) swap(n);
          else if (n instanceof HTMLElement) n.querySelectorAll("video").forEach(swap);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
    return () => mo.disconnect();
  }, []);
  return null;
}
