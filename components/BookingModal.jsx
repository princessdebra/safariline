"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { TIERS } from "@/lib/content";

const initialForm = {
  destination: "",
  dates: "",
  travelers: "2",
  tier: "comfort",
  name: "",
  email: "",
  notes: "",
};

export default function BookingModal() {
  const { booking, closeBooking, t } = useApp();
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("idle"); // idle | submitting | done | error
  const [errors, setErrors] = useState({});
  const [reference, setReference] = useState(null);

  // Re-seed the form fresh each time the modal opens, using whatever was
  // clicked (a destination chip, a CTA button, a portal card).
  useEffect(() => {
    if (booking.open) {
      const prefill = booking.prefill || {};
      const notes = prefill.activity ? `Interested in: ${prefill.activity}` : "";
      setForm({ ...initialForm, destination: prefill.destination || "", notes });
      setStatus("idle");
      setErrors({});
      setReference(null);
    }
  }, [booking.open, booking.prefill]);

  if (!booking.open) return null;

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate() {
    const next = {};
    if (!form.destination.trim()) next.destination = t("booking.required");
    if (!form.name.trim()) next.name = t("booking.required");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = t("booking.required");
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setStatus("submitting");
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "request_failed");
      setReference(data.reference);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="modal-backdrop is-open" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) closeBooking(); }}>
      <div className="modal">
        <button className="modal-close" onClick={closeBooking} aria-label={t("booking.close")}>
          &times;
        </button>

        {status === "done" ? (
          <div className="confirm-state">
            <div className="confirm-icon" aria-hidden="true">
            <svg viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="26" cy="26" r="24.5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M15 26.5l8 8 14-14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
            <h3>{t("booking.confirmTitle")}</h3>
            {reference && <p className="ref">{reference}</p>}
            <p>{t("booking.confirmBody")}</p>
            <p className="confirm-note">{t("booking.confirmNote")}</p>
            <button className="zone-cta" style={{ marginTop: "24px" }} onClick={closeBooking}>
              {t("booking.confirmDone")}
            </button>
          </div>
        ) : (
          <>
            <p className="eyebrow">{t("booking.eyebrow")}</p>
            <h3>{t("booking.title")}</h3>
            <p className="sub">{t("booking.subtitle")}</p>

            {status === "error" && (
              <p className="form-error">Something went wrong. Please try again.</p>
            )}

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="bk-destination">{t("booking.destination")}</label>
                <input
                  id="bk-destination"
                  value={form.destination}
                  onChange={(e) => update("destination", e.target.value)}
                />
                {errors.destination && <p className="field-error">{errors.destination}</p>}
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="bk-dates">{t("booking.dates")}</label>
                  <input
                    id="bk-dates"
                    placeholder="e.g. 12-20 Sep"
                    value={form.dates}
                    onChange={(e) => update("dates", e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="bk-travelers">{t("booking.travelers")}</label>
                  <input
                    id="bk-travelers"
                    type="number"
                    min="1"
                    max="20"
                    value={form.travelers}
                    onChange={(e) => update("travelers", e.target.value)}
                  />
                </div>
              </div>

              <label className="field-label-standalone" style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: ".7rem", letterSpacing: ".06em", textTransform: "uppercase", color: "var(--fg-dim)", marginBottom: "10px" }}>
                {t("booking.tier")}
              </label>
              <div className="tier-grid">
                {TIERS.map((tier) => (
                  <button
                    type="button"
                    key={tier.id}
                    className={`tier${form.tier === tier.id ? " active" : ""}`}
                    onClick={() => update("tier", tier.id)}
                  >
                    <b>{t(`booking.${tier.labelKey}`)}</b>
                    <span>{t(`booking.${tier.descKey}`)}</span>
                  </button>
                ))}
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="bk-name">{t("booking.name")}</label>
                  <input
                    id="bk-name"
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                  />
                  {errors.name && <p className="field-error">{errors.name}</p>}
                </div>
                <div className="field">
                  <label htmlFor="bk-email">{t("booking.email")}</label>
                  <input
                    id="bk-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                  />
                  {errors.email && <p className="field-error">{errors.email}</p>}
                </div>
              </div>

              <div className="field">
                <label htmlFor="bk-notes">{t("booking.notes")}</label>
                <textarea
                  id="bk-notes"
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                />
              </div>

              <button type="submit" className="submit-btn" disabled={status === "submitting"}>
                {status === "submitting" ? t("booking.submitting") : t("booking.submit")}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
