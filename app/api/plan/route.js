// app/api/plan/route.js
// POST { interests: string[], days: number, budget: string, lang: 'en'|'sw' }
// -> { source: 'live' | 'local', days: [{ label, place, text }] }
//
// Default (no ANTHROPIC_API_KEY set): runs the local, deterministic
// itineraryEngine so the planner works out of the box with zero config.
// Set ANTHROPIC_API_KEY in .env.local to switch this route to real,
// live AI itinerary generation -- see setup.md for the two-minute version.

import { NextResponse } from "next/server";
import { ZONES } from "@/lib/zones";
import { buildLocalItinerary } from "@/lib/itineraryEngine";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

function destinationBrief() {
  return ZONES.map(
    (z) => `${z.name.en} (${z.id}): ${z.kicker.en}. ${z.copy.en}`
  ).join("\n");
}

async function callClaude({ interests, days, budget, lang, apiKey }) {
  const system = [
    "You write short, concrete day-by-day Kenya travel itineraries for the Safariline platform.",
    "Use ONLY the destinations listed below -- never invent a place that isn't in this list.",
    "Respond with ONLY raw JSON (no markdown fences, no prose) matching exactly:",
    '{"days":[{"label":"Day 1","place":"Nairobi","text":"..."}]}',
    `Write the "text" and "place" fields in ${lang === "sw" ? "Swahili" : "English"}.`,
    "Keep each day's text to 1-2 sentences, warm and concrete, grounded in the brief below.",
    "",
    "DESTINATION BRIEF:",
    destinationBrief(),
  ].join("\n");

  const user = `Plan a ${days}-day Kenya trip. Interests: ${
    interests.length ? interests.join(", ") : "general safari"
  }. Travel style: ${budget}.`;

  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1200,
      system,
      messages: [{ role: "user", content: user }],
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => "");
    throw new Error(`Anthropic API error ${resp.status}: ${errText.slice(0, 200)}`);
  }

  const data = await resp.json();
  const textBlock = (data.content || []).find((b) => b.type === "text");
  if (!textBlock?.text) throw new Error("No text content in model response");

  const cleaned = textBlock.text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed.days) || parsed.days.length === 0) {
    throw new Error("Model response missing days[]");
  }
  return { days: parsed.days };
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const interests = Array.isArray(body.interests) ? body.interests.slice(0, 6) : [];
  const days = body.days;
  const budget = ["explorer", "comfort", "signature"].includes(body.budget)
    ? body.budget
    : "comfort";
  const lang = body.lang === "sw" ? "sw" : "en";

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    const local = buildLocalItinerary({ interests, days, budget, lang });
    return NextResponse.json({ source: "local", ...local });
  }

  try {
    const live = await callClaude({ interests, days, budget, lang, apiKey });
    return NextResponse.json({ source: "live", ...live });
  } catch (err) {
    const local = buildLocalItinerary({ interests, days, budget, lang });
    return NextResponse.json({
      source: "local",
      warning: "live_ai_unavailable",
      detail: String(err?.message || err),
      ...local,
    });
  }
}
