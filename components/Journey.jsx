"use client";

import { useApp } from "@/context/AppContext";
import { useInView } from "@/hooks/useInView";
import { ZONES, PORTALS } from "@/lib/zones";
import ZoneSection from "@/components/ZoneSection";

function PortalSection() {
  const { t, lang, openBooking } = useApp();
  const [ref, inView] = useInView();

  return (
    <section ref={ref} className={`zone portal${inView ? " in-view" : ""}`}>
      <div className="zone-inner">
        <p className="eyebrow">{t("portal.eyebrow")}</p>
        <h2 className="zone-title" style={{ fontSize: "clamp(2.4rem,6vw,4.4rem)" }}>
          {t("portal.title")}
        </h2>
        <p className="zone-copy" style={{ marginLeft: "auto", marginRight: "auto" }}>
          {t("portal.subtitle")}
        </p>
        <div className="portal-grid">
          {PORTALS.map((portal) => (
            <button
              key={portal.id}
              className="portal-card"
              onClick={() => openBooking({ destination: portal.name })}
            >
              <span className="pc-name">{portal.name}</span>
              <span className="pc-tag">{portal.tag[lang] || portal.tag.en}</span>
              <span className="pc-blurb">{portal.blurb[lang] || portal.blurb.en}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Journey() {
  return (
    <div id="journey-track" className="journey">
      {ZONES.map((zone) => (
        <ZoneSection key={zone.id} zone={zone} />
      ))}
      <PortalSection />
    </div>
  );
}
