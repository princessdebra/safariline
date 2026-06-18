"use client";

import { useEffect, useRef, useState } from "react";
import { subscribeScroll } from "@/lib/scrollEngine";
import { ZONES, PORTALS, ZONE_WIDTH, PORTAL_WIDTH, PORTAL_RANGE, worldLength } from "@/lib/zones";

const PORTAL_ZONE_W = PORTAL_WIDTH / PORTALS.length;

const ALL_IMAGES = [
  ...ZONES.map((z) => z.image),
  ...PORTALS.map((p) => p.image),
];

function idxFromProgress(progress) {
  const worldX = progress * worldLength();
  if (worldX >= PORTAL_RANGE.start) {
    const pIdx = Math.min(
      PORTALS.length - 1,
      Math.floor((worldX - PORTAL_RANGE.start) / PORTAL_ZONE_W)
    );
    return ZONES.length + pIdx;
  }
  return Math.min(ZONES.length - 1, Math.floor(worldX / ZONE_WIDTH));
}

export default function HeroBackground() {
  const [activeIdx, setActiveIdx] = useState(0);
  const prevRef = useRef(0);

  useEffect(() => {
    return subscribeScroll(({ progress }) => {
      const idx = idxFromProgress(progress);
      if (idx !== prevRef.current) {
        prevRef.current = idx;
        setActiveIdx(idx);
      }
    });
  }, []);

  return (
    <div className="hero-bg" aria-hidden="true">
      {ALL_IMAGES.map((src, i) => (
        <div
          key={i}
          className="hero-frame"
          style={{ opacity: i === activeIdx ? 1 : 0 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            loading={i <= 1 ? "eager" : "lazy"}
            decoding="async"
          />
        </div>
      ))}
      <div className="hero-overlay" />
    </div>
  );
}
