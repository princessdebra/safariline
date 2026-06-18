"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { subscribeScroll } from "@/lib/scrollEngine";
import { ZONES, PORTAL_RANGE, worldLength } from "@/lib/zones";

// Derives the current/next "leg" label (e.g. "NBO -> MAA") and overall
// progress percentage purely from scroll progress, so it stays in sync
// with the 3D camera without any shared React state.
function legFromProgress(progress) {
  const worldX = progress * worldLength();
  if (worldX >= PORTAL_RANGE.start) {
    const last = ZONES[ZONES.length - 1];
    return { from: last.code, to: "INTL" };
  }
  const idx = Math.min(ZONES.length - 1, Math.max(0, Math.floor(worldX / (worldLength() / (ZONES.length + 1.5)))));
  const clampedIdx = Math.min(ZONES.length - 1, idx);
  const from = ZONES[clampedIdx].code;
  const to = ZONES[Math.min(ZONES.length - 1, clampedIdx + 1)]?.code || "INTL";
  return { from, to };
}

export default function Hud() {
  const { t, theme, toggleTheme, lang, toggleLang, openPlanner } = useApp();
  const [leg, setLeg] = useState({ from: "NBO", to: "MAA" });
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const unsubscribe = subscribeScroll((state) => {
      setPct(Math.round(state.progress * 100));
      setLeg(legFromProgress(state.progress));
    });
    return unsubscribe;
  }, []);

  return (
    <>
      <div className="hud-progress" aria-hidden="true">
        <div className="hud-progress-fill" style={{ height: `${pct}%` }} />
      </div>
      <header className="hud">
        <button
          className="hud-brand"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
        >
          <span className="dot" aria-hidden="true" />
          {t("brand")}
        </button>

        <div className="hud-leg" aria-hidden="true">
          <b>{leg.from}</b>
          <span className="arrow">&rarr;</span>
          <span>{leg.to}</span>
          <span>&middot;</span>
          <span>{pct}%</span>
        </div>

        <div className="hud-controls">
          <button className="hud-btn icon" onClick={toggleLang} aria-label="Toggle language">
            {lang === "en" ? "SW" : "EN"}
          </button>
          <button className="hud-btn icon" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === "dark" ? "Day" : "Night"}
          </button>
          <button className="hud-btn primary" onClick={openPlanner}>
            {t("hud.planTrip")}
          </button>
        </div>
      </header>
    </>
  );
}
