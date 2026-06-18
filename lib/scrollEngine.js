// lib/scrollEngine.js
// A tiny, framework-free scroll-progress broadcaster. The 3D camera and the
// HUD both need the *same* high-frequency scroll progress value (driven on
// every animation frame), and routing that through React state would mean
// a re-render 60 times a second across the whole tree. Instead this module
// runs one rAF loop and pushes the value to subscribers directly -- each
// subscriber decides for itself how to use it (mutate a Three.js camera,
// write to a ref's style.width, etc.) without ever triggering React.
//
// Call initScrollEngine() once on mount (e.g. in app/page.js). Components
// call subscribeScroll(fn) in their own effects and clean up on unmount.

let listeners = new Set();
let rafId = null;
let trackEl = null;
let state = { progress: 0, scrollY: 0, trackHeight: 0, pastJourney: 0 };

function measure() {
  trackEl = document.getElementById("journey-track");
}

function tick() {
  const scrollY = window.scrollY || window.pageYOffset || 0;
  let progress = 0;
  let pastJourney = 0;

  if (trackEl) {
    const rect = trackEl.getBoundingClientRect();
    const trackHeight = trackEl.offsetHeight;
    const viewportH = window.innerHeight || 1;
    const scrollable = Math.max(trackHeight - viewportH, 1);
    // rect.top is the track's top relative to viewport; 0 when track top
    // hits viewport top, negative as we scroll through it.
    progress = clamp01(-rect.top / scrollable);
    // how far (in viewport-heights) we've scrolled past the end of the
    // track, used to fade the canvas out under the footer content.
    if (rect.bottom < viewportH) {
      pastJourney = clamp01((viewportH - rect.bottom) / viewportH);
    }
    state.trackHeight = trackHeight;
  }

  state.progress = progress;
  state.scrollY = scrollY;
  state.pastJourney = pastJourney;

  listeners.forEach((fn) => fn(state));
  rafId = requestAnimationFrame(tick);
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function initScrollEngine() {
  if (typeof window === "undefined") return;
  measure();
  window.addEventListener("resize", measure, { passive: true });
  if (!rafId) rafId = requestAnimationFrame(tick);
}

export function disposeScrollEngine() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
  listeners.clear();
  if (typeof window !== "undefined") window.removeEventListener("resize", measure);
  trackEl = null;
}

export function subscribeScroll(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getScrollState() {
  return state;
}
