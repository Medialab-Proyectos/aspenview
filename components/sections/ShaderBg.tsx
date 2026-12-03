"use client";

import { useEffect, useRef, useState } from "react";
import { ShaderFill, type Shader } from "@figma/expressive-components";
import {
  setup,
  render,
  manifest,
} from "@/lib/custom-effects/CodeComponentId_8ce92017e53431a2f04b3574f4ba7c98f6f55f1e_625";

// "Moving gradient" shader exported from Figma (used by hero + CTA sections) — params verbatim.
const shader: Shader = {
  setup,
  render,
  params: {
    intensity: 0,
    gradient: {
      stops: [
        { position: 0, color: { r: 0, g: 0.545098066329956, b: 0.7882353067398071, a: 1 } },
        { position: 0.5, color: { r: 0.0470588244497776, g: 0.10196078568696976, b: 0.1568627506494522, a: 1 } },
        { position: 1, color: { r: 0.0470588244497776, g: 0.10196078568696976, b: 0.1568627506494522, a: 1 } },
      ],
    },
    gradientBalance: 0,
    material: 0,
    morphSpeed: 1,
    detail: 0.22999998927116394,
    twist: 1.2200000286102295,
    zoom: 31,
    gradientMethod: 0,
    warp: 0.8100000023841858,
    rotationSpeed: 6,
  },
  manifest,
};

/* Static stand-in with the shader's colours (brand blue #008BC9 fading into #0C1A28). */
const FALLBACK: React.CSSProperties = {
  background:
    "radial-gradient(60% 70% at 85% 15%, rgba(0,139,201,0.55) 0%, rgba(0,139,201,0) 70%)," +
    "radial-gradient(55% 60% at 10% 90%, rgba(0,139,201,0.35) 0%, rgba(0,139,201,0) 70%), #0c1a28",
};

/* iPhone / iPad (iPadOS reports itself as a Mac with touch). Safari on iOS 26 exposes WebGPU, but the
   animated shader exhausts the GPU memory of the tab together with the page videos and Safari keeps
   reloading the page ("can't open the site on iPhone", Dec 2026). */
function isIOS() {
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function canRunShader() {
  if (typeof navigator === "undefined") return false;
  if (!("gpu" in navigator)) return false;
  if (isIOS()) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return true;
}

export default function ShaderBg({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!canRunShader()) return;
    setAllowed(true);
    /* only keep a GPU context alive while the section is on screen, so pages with a hero and a closing
       CTA never run two shaders at once */
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} style={FALLBACK}>
      {allowed && visible && (
        <ShaderFill shader={shader} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      )}
    </div>
  );
}
