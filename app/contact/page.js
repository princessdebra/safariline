"use client";

import Link from "next/link";
import { useState } from "react";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle");

  function update(k, v) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setStatus("submitting");
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          destination: "General enquiry",
          name: form.name,
          email: form.email,
          notes: form.message,
          dates: "",
          travelers: "1",
          tier: "explorer",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error();
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="inner-page">
      <nav className="inner-nav">
        <Link href="/" className="inner-back">
          <span className="inner-back-arrow" aria-hidden="true">←</span>
          Back to home
        </Link>
        <span className="inner-brand">
          <span className="dot" aria-hidden="true" />
          Safariline
        </span>
      </nav>

      <div className="inner-header">
        <p className="eyebrow">Contact</p>
        <h1>Get in touch</h1>
        <p className="lead">
          Questions about a destination, a trip in progress, or anything else — send a message
          and we'll reply within one business day.
        </p>
      </div>

      <div className="inner-body">
        {status === "done" ? (
          <div style={{ padding: "40px 0" }}>
            <div className="confirm-icon" aria-hidden="true">
              <svg viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="26" cy="26" r="24.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M15 26.5l8 8 14-14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 style={{ marginTop: 0 }}>Message received</h2>
            <p>We'll be in touch at <strong style={{ color: "var(--fg)" }}>{form.email}</strong> within one business day.</p>
            <button className="zone-cta" onClick={() => setStatus("idle")} style={{ marginTop: "8px" }}>
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="c-name">Your name</label>
              <input id="c-name" value={form.name} onChange={(e) => update("name", e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="c-email">Email address</label>
              <input id="c-email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="c-msg">Message</label>
              <textarea
                id="c-msg"
                value={form.message}
                onChange={(e) => update("message", e.target.value)}
                required
                style={{ minHeight: "140px" }}
              />
            </div>
            {status === "error" && (
              <p className="form-error">Something went wrong — please try again or email us directly.</p>
            )}
            <button type="submit" className="submit-btn" disabled={status === "submitting"}>
              {status === "submitting" ? "Sending…" : "Send message"}
            </button>
            <p style={{ marginTop: "20px", fontSize: "0.82rem", color: "var(--fg-dim)" }}>
              Prefer email?{" "}
              <a href="mailto:debiiie.kip@gmail.com" style={{ color: "var(--ember)" }}>
                debiiie.kip@gmail.com
              </a>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
