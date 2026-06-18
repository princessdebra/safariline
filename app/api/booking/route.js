// app/api/booking/route.js
// Validates the booking form and sends two emails via Resend:
//   1. A notification to the host (NOTIFICATION_EMAIL)
//   2. An auto-reply confirmation to the guest
//
// Required env vars (add to .env.local):
//   RESEND_API_KEY      — from resend.com (free tier: 100 emails/day)
//   NOTIFICATION_EMAIL  — the address that receives booking alerts
//
// Optional:
//   RESEND_FROM         — verified sender address (default: onboarding@resend.dev)
//
// If RESEND_API_KEY is not set the route still works — it returns the
// reference number so the UI flow completes, but no email is sent.

import { NextResponse } from "next/server";
import { Resend } from "resend";

const TIER_LABELS = { explorer: "Explorer", comfort: "Comfort", signature: "Signature" };

function generateRef() {
  return `SFL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

function hostHtml({ destination, name, email, dates, travelers, tier, notes, reference, receivedAt }) {
  const tierLabel = TIER_LABELS[tier] || tier;
  const rows = [
    ["Reference", reference],
    ["Destination", destination],
    ["Travel dates", dates || "—"],
    ["Travelers", travelers],
    ["Tier", tierLabel],
    ["Guest name", name],
    ["Guest email", `<a href="mailto:${email}" style="color:#e8b649">${email}</a>`],
    ["Notes", notes || "—"],
    ["Received", new Date(receivedAt).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" })],
  ];
  const tableRows = rows
    .map(
      ([label, value]) => `
      <tr>
        <td style="padding:8px 14px;border-bottom:1px solid #1d2c22;width:140px;color:#7fa8a3;font-size:12px;vertical-align:top;white-space:nowrap">${label}</td>
        <td style="padding:8px 14px;border-bottom:1px solid #1d2c22;color:#f3ecdd;font-size:14px">${value}</td>
      </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>New booking — Safariline</title></head>
<body style="margin:0;padding:0;background:#0c1410;font-family:'Helvetica Neue',Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:40px auto">
    <tr><td style="padding:32px 32px 24px;border-bottom:1px solid #1d2c22">
      <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#e8b649">Safariline</p>
      <h1 style="margin:0;font-size:22px;color:#f3ecdd;font-weight:600">New booking request</h1>
    </td></tr>
    <tr><td style="padding:0">
      <table width="100%" cellpadding="0" cellspacing="0">${tableRows}</table>
    </td></tr>
    <tr><td style="padding:24px 32px">
      <a href="mailto:${email}?subject=Re: Your Safariline request ${reference}"
         style="display:inline-block;background:#e8b649;color:#0c1410;padding:12px 24px;border-radius:99px;font-size:13px;font-weight:600;text-decoration:none;letter-spacing:0.04em">
        Reply to guest
      </a>
    </td></tr>
  </table>
</body>
</html>`;
}

function guestHtml({ destination, name, reference, tier, dates, travelers }) {
  const tierLabel = TIER_LABELS[tier] || tier;
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Your Safariline request</title></head>
<body style="margin:0;padding:0;background:#0c1410;font-family:'Helvetica Neue',Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:40px auto">
    <tr><td style="padding:32px 32px 24px;border-bottom:1px solid #1d2c22">
      <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#e8b649">Safariline</p>
      <h1 style="margin:0;font-size:22px;color:#f3ecdd;font-weight:600">Request received, ${name.split(" ")[0]}.</h1>
    </td></tr>
    <tr><td style="padding:24px 32px 8px">
      <p style="margin:0 0 20px;color:#cfc6b2;font-size:15px;line-height:1.6">
        We have your request for <strong style="color:#f3ecdd">${destination}</strong> and will be in touch within 24 hours to discuss dates, availability and your itinerary.
      </p>
      <table cellpadding="0" cellspacing="0" style="border-left:2px solid #e8b649;padding-left:16px;margin-bottom:24px">
        <tr><td style="padding:4px 0;color:#7fa8a3;font-size:12px">Reference</td></tr>
        <tr><td style="color:#e8b649;font-size:18px;font-weight:600;letter-spacing:0.06em">${reference}</td></tr>
        ${dates ? `<tr><td style="padding-top:12px;color:#7fa8a3;font-size:12px">Dates</td></tr><tr><td style="color:#f3ecdd;font-size:14px">${dates}</td></tr>` : ""}
        <tr><td style="padding-top:12px;color:#7fa8a3;font-size:12px">Tier</td></tr>
        <tr><td style="color:#f3ecdd;font-size:14px">${tierLabel} · ${travelers} traveller${travelers !== "1" ? "s" : ""}</td></tr>
      </table>
      <p style="margin:0;color:#7fa8a3;font-size:12px;line-height:1.6">
        Keep this reference handy. No payment has been taken — this is a planning request only.
      </p>
    </td></tr>
    <tr><td style="padding:24px 32px 32px;border-top:1px solid #1d2c22">
      <p style="margin:0;color:#7fa8a3;font-size:11px">Safariline · The Kenya Atlas</p>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const required = ["destination", "name", "email"];
  const missing = required.filter((k) => !body?.[k] || String(body[k]).trim() === "");
  if (missing.length) {
    return NextResponse.json({ ok: false, error: "missing_fields", fields: missing }, { status: 400 });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 });
  }

  const reference = generateRef();
  const receivedAt = new Date().toISOString();
  const payload = { ...body, reference, receivedAt };

  // Send emails when RESEND_API_KEY + NOTIFICATION_EMAIL are configured.
  // Omitting the key leaves the flow intact — bookings just don't send mail.
  if (process.env.RESEND_API_KEY && process.env.NOTIFICATION_EMAIL) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const from = process.env.RESEND_FROM || "Safariline <onboarding@resend.dev>";

      await Promise.all([
        resend.emails.send({
          from,
          to: [process.env.NOTIFICATION_EMAIL],
          subject: `New booking — ${body.destination} · ${reference}`,
          html: hostHtml(payload),
        }),
        resend.emails.send({
          from,
          to: [body.email],
          subject: `Your Safariline request is confirmed · ${reference}`,
          html: guestHtml(payload),
        }),
      ]);
    } catch (err) {
      // Log but don't surface mail errors to the guest — the booking is still valid.
      console.error("[booking] email send failed:", err?.message);
    }
  }

  return NextResponse.json({ ok: true, reference, receivedAt });
}
