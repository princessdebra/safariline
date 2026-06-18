"use client";

import { useApp } from "@/context/AppContext";
import { useInView } from "@/hooks/useInView";

export default function ZoneSection({ zone }) {
  const { t, lang, openBooking } = useApp();
  const [ref, inView] = useInView();

  const name = zone.name[lang] || zone.name.en;
  const kicker = zone.kicker[lang] || zone.kicker.en;
  const copy = zone.copy[lang] || zone.copy.en;

  return (
    <section
      ref={ref}
      id={`zone-${zone.id}`}
      className={`zone align-${zone.align}${inView ? " in-view" : ""}`}
    >
      <div className="zone-inner">
        <div className="zone-tag">
          <span><b>{zone.code}</b></span>
          <span>{zone.coords}</span>
          <span>{zone.alt}</span>
          <span>{zone.time}</span>
        </div>
        <p className="zone-kicker">{kicker}</p>
        <h2 className="zone-title">{name}</h2>
        <p className="zone-copy">{copy}</p>
        <div className="chips">
          {zone.chips.map((chip, i) => (
            <button
              key={i}
              className="chip"
              onClick={() =>
                openBooking({
                  destination: name,
                  activity: chip[lang] || chip.en,
                })
              }
            >
              <span className="chip-no">0{i + 1}</span>
              <span className="chip-label">{chip[lang] || chip.en}</span>
            </button>
          ))}
        </div>
        <button className="zone-cta" onClick={() => openBooking({ destination: name })}>
          {t("booking.title")}
        </button>
      </div>
    </section>
  );
}
