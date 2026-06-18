"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { INTERESTS, BUDGETS } from "@/lib/content";

export default function PlannerDrawer() {
  const { plannerOpen, closePlanner, t, lang } = useApp();
  const [interests, setInterests] = useState(["safari"]);
  const [days, setDays] = useState(6);
  const [budget, setBudget] = useState("comfort");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  function toggleInterest(id) {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }

  async function handleGenerate() {
    setLoading(true);
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ interests, days, budget, lang }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ source: "local", days: [], error: true });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className={`scrim${plannerOpen ? " show" : ""}`} onClick={closePlanner} />
      <aside className={`planner${plannerOpen ? " is-open" : ""}`} aria-hidden={!plannerOpen}>
        <div className="planner-head">
          <div>
            <h3>{t("planner.title")}</h3>
            <p>{t("planner.subtitle")}</p>
          </div>
          <button className="modal-close" onClick={closePlanner} aria-label={t("planner.close")}>
            &times;
          </button>
        </div>

        <div className="planner-body">
          <span className="planner-label">{t("planner.interestLabel")}</span>
          <div className="planner-chips">
            {INTERESTS.map((id) => (
              <button
                key={id}
                className={`pchip${interests.includes(id) ? " active" : ""}`}
                onClick={() => toggleInterest(id)}
              >
                {t(`interests.${id}`)}
              </button>
            ))}
          </div>

          <span className="planner-label">{t("planner.paceLabel")}</span>
          <div className="days-stepper">
            <button onClick={() => setDays((d) => Math.max(2, d - 1))} aria-label="Fewer days">&minus;</button>
            <span className="days-num">{days} {t("planner.days")}</span>
            <button onClick={() => setDays((d) => Math.min(12, d + 1))} aria-label="More days">+</button>
          </div>

          <span className="planner-label">{t("planner.budgetLabel")}</span>
          <div className="planner-chips">
            {BUDGETS.map((id) => (
              <button
                key={id}
                className={`pchip${budget === id ? " active" : ""}`}
                onClick={() => setBudget(id)}
              >
                {t(`budgets.${id}`)}
              </button>
            ))}
          </div>

          {result && (
            <>
              <span className={`badge${result.source === "live" ? " live" : ""}`}>
                {result.source === "live" ? t("planner.liveBadge") : t("planner.localBadge")}
              </span>
              <div className="planner-msgs">
                {(result.days || []).map((d, i) => (
                  <div className="msg bot" key={i}>
                    <span className="msg-day-label">{d.label}</span>
                    <span className="msg-place">{d.place}</span>
                    {d.text}
                  </div>
                ))}
              </div>
              <p className="planner-footnote">{t("planner.footnote")}</p>
            </>
          )}
        </div>

        <div className="planner-foot">
          <button className="submit-btn" onClick={handleGenerate} disabled={loading}>
            {loading ? t("planner.thinking") : result ? t("planner.regenerate") : t("planner.generate")}
          </button>
        </div>
      </aside>
    </>
  );
}
