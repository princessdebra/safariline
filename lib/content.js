// lib/content.js
// Editorial content for the closing (non-3D) sections: guides, the
// festival/seasonal calendar, and testimonials. All copy is illustrative
// placeholder content for this demo build -- swap in real editorial and
// verified dates before shipping (see setup.md).

export const GUIDES = [
  {
    no: "01",
    title: { en: "Reading the Great Migration", sw: "Kusoma Uhamiaji Mkubwa" },
    body: {
      en: "River crossings don't run on a timetable. Here's how to time a Mara trip around the herds, not a guess.",
      sw: "Kuvuka mto hakufuati ratiba. Hivi ndivyo unavyopanga safari ya Mara kulingana na makundi, si bahati nasibu.",
    },
  },
  {
    no: "02",
    title: { en: "Five climates, one duffel bag", sw: "Hali tano za hewa, mzigo mmoja" },
    body: {
      en: "What to actually pack for Mount Kenya, from rainforest humidity to summit frost.",
      sw: "Nini hasa kubeba kwa Mlima Kenya, kutoka unyevu wa msitu hadi baridi ya kileleni.",
    },
  },
  {
    no: "03",
    title: { en: "A first afternoon in Lamu", sw: "Mchana wa kwanza Lamu" },
    body: {
      en: "No map will save you in the Old Town's alleys, and that's the point. A short orientation before you get pleasantly lost.",
      sw: "Hakuna ramani itakayokuokoa vichochoroni vya Mji Mkongwe, na ndiyo lengo. Maelezo mafupi kabla ya kupotea kwa furaha.",
    },
  },
];

export const CALENDAR = [
  {
    date: { en: "Jul \u2013 Oct", sw: "Jul \u2013 Okt" },
    title: { en: "Great Migration river crossings", sw: "Kuvuka mto, Uhamiaji Mkubwa" },
    place: "Maasai Mara",
  },
  {
    date: { en: "Aug", sw: "Ago" },
    title: { en: "Maralal Camel Derby", sw: "Mashindano ya Ngamia Maralal" },
    place: "Maralal, Samburu",
  },
  {
    date: { en: "Nov", sw: "Nov" },
    title: { en: "Lamu Cultural Festival", sw: "Tamasha la Utamaduni la Lamu" },
    place: "Lamu Old Town",
  },
  {
    date: { en: "Jun", sw: "Jun" },
    title: { en: "Rhino Charge off-road rally", sw: "Mbio za Rhino Charge" },
    place: { en: "Venue announced yearly", sw: "Eneo hutangazwa kila mwaka" },
  },
  {
    date: { en: "Dec \u2013 Feb", sw: "Des \u2013 Feb" },
    title: { en: "Longest golden hour of the year", sw: "Saa ndefu zaidi ya jua kuchwa" },
    place: "Diani Beach",
  },
];

export const TESTIMONIALS = [
  {
    quote: {
      en: "We planned a honeymoon in an afternoon. The itinerary sketch nailed our pace, then a real designer refined the details.",
      sw: "Tulipanga fungate katika mchana mmoja. Mchoro wa ratiba ulipata mwendo wetu sawasawa, kisha mpangaji halisi akaboresha maelezo.",
    },
    who: "Amara, Lagos",
  },
  {
    quote: {
      en: "I scrolled the journey before I'd decided to go to Kenya at all. Twenty minutes later I was filling out the Mara form.",
      sw: "Nilisogeza safari kabla hata sijapanga kwenda Kenya. Dakika ishirini baadaye nilikuwa najaza fomu ya Mara.",
    },
    who: "Tom, London",
  },
  {
    quote: {
      en: "Diani to Lamu by dhow was exactly the pace we asked for. Slow mornings, sharp recommendations.",
      sw: "Kutoka Diani hadi Lamu kwa jahazi kulikuwa sawa na mwendo tulioomba. Asubuhi za utulivu, mapendekezo sahihi.",
    },
    who: "Priya, Singapore",
  },
];

export const TIERS = [
  { id: "explorer", labelKey: "tierExplorer", descKey: "tierExplorerDesc" },
  { id: "comfort", labelKey: "tierComfort", descKey: "tierComfortDesc" },
  { id: "signature", labelKey: "tierSignature", descKey: "tierSignatureDesc" },
];

export const INTERESTS = ["safari", "beach", "culture", "adventure", "honeymoon", "family"];
export const BUDGETS = ["explorer", "comfort", "signature"];
