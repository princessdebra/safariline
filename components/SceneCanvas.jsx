"use client";

import { useEffect, useRef, useState } from "react";
import { createSceneEngine } from "@/lib/sceneEngine";
import { subscribeScroll, getScrollState } from "@/lib/scrollEngine";

function isMobileDevice() {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 820 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
}

export default function SceneCanvas() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(0);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const mobile = isMobileDevice();
    const engine = createSceneEngine(canvas, { mobile });
    if (!engine) {
      setWebglFailed(true);
      return;
    }
    engineRef.current = engine;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    engine.setReducedMotion(reducedMotionQuery.matches);
    const onReducedMotionChange = (e) => engine.setReducedMotion(e.matches);
    reducedMotionQuery.addEventListener?.("change", onReducedMotionChange);

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      engine.resize(w, h);
    };
    onResize();
    window.addEventListener("resize", onResize, { passive: true });

    const unsubscribe = subscribeScroll(() => {});

    function loop(time) {
      const dt = lastTimeRef.current ? (time - lastTimeRef.current) / 1000 : 0.016;
      lastTimeRef.current = time;
      const state = getScrollState();
      // Fade the 3D scene out once the user scrolls past the cinematic
      // journey into the static footer content, so it doesn't compete
      // with the guides/calendar/testimonials sections underneath.
      canvas.style.opacity = String(1 - state.pastJourney * 0.92);
      try {
        engine.update(state.progress, dt);
      } catch {
        // If a runtime error occurs inside the WebGL loop, fail soft rather
        // than spamming the console every frame.
        cancelAnimationFrame(rafRef.current);
        setWebglFailed(true);
        return;
      }
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", onResize);
      reducedMotionQuery.removeEventListener?.("change", onReducedMotionChange);
      unsubscribe();
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  if (webglFailed) {
    return <div className="scene-fallback" aria-hidden="true" />;
  }

  return <canvas id="scene-canvas" ref={canvasRef} aria-hidden="true" />;
}
