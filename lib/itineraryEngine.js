// lib/itineraryEngine.js
// Deterministic, dependency-free itinerary sketch. This is the server-side
// fallback used by app/api/plan/route.js whenever no ANTHROPIC_API_KEY is
// configured (the default for this demo), and also the safety net if a
// live model call fails. It only ever recombines copy that already lives
// in zones.js, so it can never invent a destination or fact that isn't on
// the site itself.

import { ZONES } from "./zones";

const INTEREST_MAP = {
  safari: ["mara", "amboseli", "tsavo"],
  beach: ["diani", "watamu", "lamu"],
  culture: ["nairobi", "lamu", "mara"],
  adventure: ["mtkenya", "hellsgate"],
  honeymoon: ["diani", "lamu", "naivasha"],
  family: ["naivasha", "hellsgate", "nairobi"],
};

const TIER_STAY = {
  explorer: { en: "a budget-friendly camp or guesthouse", sw: "kambi au nyumba ya wageni ya bei nafuu" },
  comfort: { en: "a comfortable mid-range lodge", sw: "nyumba ya kati ya kifahari" },
  signature: { en: "a private-guide luxury camp", sw: "kambi ya kifahari na kiongozi binafsi" },
};

function pickZoneIds(interests) {
  const wanted = new Set();
  (interests.length ? interests : ["safari"]).forEach((i) => {
    (INTEREST_MAP[i] || []).forEach((id) => wanted.add(id));
  });
  if (wanted.size === 0) ZONES.slice(0, 3).forEach((z) => wanted.add(z.id));
  // preserve the journey's narrative order rather than the interest order
  return ZONES.filter((z) => wanted.has(z.id)).map((z) => z.id);
}

export function buildLocalItinerary({ interests = [], days = 5, budget = "comfort", lang = "en" }) {
  const safeDays = Math.min(Math.max(parseInt(days, 10) || 5, 2), 12);
  const orderedIds = pickZoneIds(interests);
  const byId = Object.fromEntries(ZONES.map((z) => [z.id, z]));
  const stay = TIER_STAY[budget] || TIER_STAY.comfort;

  // Always open in Nairobi (the real-world gateway) if it isn't already first.
  const sequence = orderedIds.includes("nairobi")
    ? orderedIds
    : ["nairobi", ...orderedIds];

  const result = [];
  let dayNum = 1;
  let i = 0;

  while (dayNum <= safeDays) {
    const remainingDays = safeDays - dayNum + 1;
    const remainingStops = sequence.length - i;
    const span = remainingStops > 0 ? Math.max(1, Math.round(remainingDays / remainingStops)) : 1;
    const id = sequence[Math.min(i, sequence.length - 1)];
    const zone = byId[id];
    const label = span > 1 ? `Day ${dayNum}\u2013${Math.min(dayNum + span - 1, safeDays)}` : `Day ${dayNum}`;
    const chip = zone.chips[0];
    const text =
      lang === "sw"
        ? `${zone.name.sw}: ${zone.copy.sw} Tumia ${stay.sw}, na ujumuishe \u201c${chip.sw}\u201d kama shughuli kuu.`
        : `${zone.name.en}: ${zone.copy.en} Stay in ${stay.en}, and build the day around \u201c${chip.en}.\u201d`;

    result.push({ label, place: zone.name[lang] || zone.name.en, text });
    dayNum += span;
    i += 1;
    if (i >= sequence.length) i = sequence.length - 1; // linger on the last stop if days remain
  }

  return { days: result };
}
