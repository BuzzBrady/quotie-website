"use client";

import { useEffect, useState } from "react";
import VslStage, { STAGE_H, STAGE_W } from "@/components/vsl/VslStage";
import { DURATION, TIMELINE } from "@/components/vsl/script";

declare global {
  interface Window {
    /** Set by this page; the player (or an export script) calls it with the time in seconds. */
    __vslSetTime?: (t: number) => void;
  }
}

/**
 * Draws the explainer for whatever time it is told. The homepage player embeds
 * this page in a 1280×720 iframe and drives it, so the app mockups always lay
 * out at desktop width however small the player is on screen.
 *
 * On its own: `?t=42` shows a single frame, `?play=1` plays through, and
 * `?scene=12` loops one scene silently (1–21, in script order) with its line
 * underneath — for rehearsing and recording the voiceover scene by scene.
 */
export default function ExplainerFramePage() {
  const [t, setT] = useState(0);
  const [scale, setScale] = useState(1);
  const [prompt, setPrompt] = useState<{ n: number; text: string } | null>(null);

  useEffect(() => {
    window.__vslSetTime = (next: number) => setT(Math.max(0, Math.min(DURATION, next)));
    if (window.parent !== window) {
      window.parent.postMessage({ type: "vsl-ready" }, window.location.origin);
    }

    const params = new URLSearchParams(window.location.search);
    const at = Number(params.get("t"));
    if (at > 0) window.__vslSetTime(at);

    let raf = 0;
    const sceneNo = Number(params.get("scene"));
    const scene = TIMELINE[sceneNo - 1];
    if (scene) {
      // Deferred so the first client render still matches the server's.
      setTimeout(() => setPrompt({ n: sceneNo, text: scene.vo }), 0);
      // Play the scene, hold its last frame for a beat, then start again.
      const span = scene.dur + 1.5;
      const t0 = performance.now();
      const tick = (now: number) => {
        const local = ((now - t0) / 1000) % span;
        window.__vslSetTime?.(scene.start + Math.min(local, scene.dur - 0.4));
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    } else if (params.get("play")) {
      const t0 = performance.now() - (at > 0 ? at * 1000 : 0);
      const tick = (now: number) => {
        window.__vslSetTime?.((now - t0) / 1000);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    // Leave room under the picture for the line when rehearsing a scene.
    const fit = () =>
      setScale(
        Math.min(window.innerWidth / STAGE_W, (window.innerHeight - (scene ? 150 : 0)) / STAGE_H),
      );
    fit();
    window.addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
      delete window.__vslSetTime;
    };
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden bg-black">
      <div
        className="origin-top-left"
        style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}
      >
        <VslStage t={t} />
      </div>
      {prompt && (
        <div className="absolute inset-x-0 bottom-0 flex h-[150px] items-center gap-6 bg-black px-8 text-white">
          <span className="shrink-0 font-mono text-sm uppercase tracking-[0.16em] text-brand-cyan">
            Scene {prompt.n} of {TIMELINE.length}
          </span>
          <p className="text-[19px] leading-snug text-white/90">{prompt.text}</p>
        </div>
      )}
    </div>
  );
}
