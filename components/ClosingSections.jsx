"use client";

import Link from "next/link";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { GUIDES, CALENDAR, TESTIMONIALS } from "@/lib/content";

const FOOT_HREFS = ["/about", "/guides", "/press", "/contact", "/privacy"];

function GuidesSection({ t, lang }) {
  return (
    <div className="section-row">
      <div className="section-head left">
        <p className="eyebrow">{t("closing.guidesEyebrow")}</p>
        <h2>{t("closing.guidesTitle")}</h2>
      </div>
      <div className="guides-grid">
        {GUIDES.map((g) => (
          <div className="guide-card" key={g.no}>
            <span className="gc-no">{g.no}</span>
            <h3>{g.title[lang] || g.title.en}</h3>
            <p>{g.body[lang] || g.body.en}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function place(entry, lang) {
  if (typeof entry === "string") return entry;
  return entry[lang] || entry.en;
}

function CalendarSection({ t, lang }) {
  return (
    <div className="section-row">
      <div className="section-head left">
        <p className="eyebrow">{t("closing.calendarEyebrow")}</p>
        <h2>{t("closing.calendarTitle")}</h2>
      </div>
      <div className="cal-list">
        {CALENDAR.map((c, i) => (
          <div className="cal-row" key={i}>
            <span className="cal-date">{c.date[lang] || c.date.en}</span>
            <h4>{c.title[lang] || c.title.en}</h4>
            <span className="cal-place">{place(c.place, lang)}</span>
          </div>
        ))}
      </div>
      <p className="cal-note">{t("closing.calendarNote")}</p>
    </div>
  );
}

function TestimonialsSection({ t, lang }) {
  return (
    <div className="section-row">
      <div className="section-head left">
        <p className="eyebrow">{t("closing.testiEyebrow")}</p>
        <h2>{t("closing.testiTitle")}</h2>
      </div>
      <div className="testimonials">
        {TESTIMONIALS.map((te, i) => (
          <div className="testi" key={i}>
            <p className="quote">{te.quote[lang] || te.quote.en}</p>
            <p className="who">{te.who}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PlannerPromo({ t, openPlanner }) {
  return (
    <div className="section-row">
      <div className="planner-promo">
        <div>
          <p className="eyebrow">{t("closing.plannerPromoEyebrow")}</p>
          <h2>{t("closing.plannerPromoTitle")}</h2>
          <p>{t("closing.plannerPromoBody")}</p>
          <button className="zone-cta" onClick={openPlanner}>
            {t("closing.plannerPromoCta")}
          </button>
        </div>
        <div className="stat-grid">
          <div className="stat"><b>{t("closing.stat1Num")}</b><span>{t("closing.stat1Label")}</span></div>
          <div className="stat"><b>{t("closing.stat2Num")}</b><span>{t("closing.stat2Label")}</span></div>
          <div className="stat"><b>{t("closing.stat3Num")}</b><span>{t("closing.stat3Label")}</span></div>
        </div>
      </div>
    </div>
  );
}

function Footer({ t }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    // Demo build: no backend is wired up here, so nothing is actually
    // sent or stored anywhere. See setup.md to connect a real list.
    if (!email.trim()) return;
    setDone(true);
  }

  const links = t("closing.footLinks");
  const linkList = Array.isArray(links) ? links : [];

  return (
    <>
      <div className="footer-bottom">
        {done ? (
          <p className="eyebrow">{t("closing.newsletterDone")}</p>
        ) : (
          <form className="newsletter" onSubmit={handleSubmit}>
            <input
              type="email"
              required
              placeholder={t("closing.newsletterPlaceholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email"
            />
            <button type="submit">{t("closing.newsletterCta")}</button>
          </form>
        )}
        <ul className="foot-links">
          {linkList.map((label, i) => (
            <li key={i}>
              <Link href={FOOT_HREFS[i]}>{label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export default function ClosingSections() {
  const { t, lang, openPlanner } = useApp();

  return (
    <section className="closing">
      <GuidesSection t={t} lang={lang} />
      <CalendarSection t={t} lang={lang} />
      <TestimonialsSection t={t} lang={lang} />
      <PlannerPromo t={t} openPlanner={openPlanner} />
      <Footer t={t} />
    </section>
  );
}
