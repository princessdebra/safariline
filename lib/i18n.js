// lib/i18n.js
// Minimal, dependency-free i18n. Two locales are wired end-to-end (en, sw)
// covering chrome, modals, and the planner. Long-form zone copy lives in
// zones.js with its own { en, sw } pairs. Add a locale by adding a key here
// -- every component reads through t(), so nothing else needs to change.

export const LOCALES = [
  { code: "en", label: "EN" },
  { code: "sw", label: "SW" },
];

const dict = {
  en: {
    brand: "Safariline",
    hud: {
      planTrip: "Plan my trip",
      menu: "Menu",
      theme: "Theme",
      dark: "Dark",
      light: "Light",
      scrollHint: "Scroll to begin the journey",
    },
    nav: {
      journey: "The Journey",
      planner: "Itinerary Sketch",
      guides: "Guides",
      calendar: "Calendar",
      packages: "Packages",
    },
    chip: {
      addToTrip: "Add to trip",
    },
    booking: {
      eyebrow: "Booking request -- no payment now",
      title: "Plan this leg",
      subtitle:
        "Tell us the shape of your trip. A travel designer turns it into a real itinerary and sends a secure payment link once it's confirmed.",
      destination: "Destination",
      dates: "Travel dates",
      travelers: "Travelers",
      tier: "Package",
      tierExplorer: "Explorer",
      tierExplorerDesc: "Independent, ground-level adventure",
      tierComfort: "Comfort",
      tierComfortDesc: "Guided comfort, mid-range camps",
      tierSignature: "Signature",
      tierSignatureDesc: "Private guides, luxury camps",
      name: "Full name",
      email: "Email",
      notes: "Anything we should know? (optional)",
      submit: "Request itinerary",
      submitting: "Sending request...",
      close: "Close",
      confirmTitle: "Request received",
      confirmBody:
        "A Safariline travel designer replies within one business day with a tailored itinerary and a secure payment link. No card details are collected here.",
      confirmNote:
        "No payment has been taken. A travel designer will reach out within one business day to confirm availability and next steps.",
      confirmDone: "Back to the journey",
      required: "Required",
    },
    planner: {
      title: "Itinerary Sketch",
      subtitle: "Pick a pace and an interest -- get an instant starting itinerary.",
      interestLabel: "What pulls you in?",
      paceLabel: "How many days?",
      budgetLabel: "Travel style",
      generate: "Sketch my itinerary",
      regenerate: "Sketch again",
      thinking: "Sketching your route...",
      liveBadge: "Live AI",
      localBadge: "Instant sketch",
      footnote:
        "Generated instantly from your picks. Add an API key to connect live AI -- see setup.md.",
      close: "Close",
      days: "days",
    },
    interests: {
      safari: "Safari & wildlife",
      beach: "Beach & marine",
      culture: "Culture & heritage",
      adventure: "Adventure & hiking",
      honeymoon: "Honeymoon & luxury",
      family: "Family travel",
    },
    budgets: {
      explorer: "Explorer",
      comfort: "Comfort",
      signature: "Signature",
    },
    closing: {
      guidesEyebrow: "Field notes",
      guidesTitle: "Travel guides, written before you ask",
      calendarEyebrow: "Plan around it",
      calendarTitle: "Festivals & seasonal moments",
      calendarNote: "Dates are indicative -- confirm exact timing before booking.",
      testiEyebrow: "Heard on the trail",
      testiTitle: "Travelers, in their own words",
      plannerPromoEyebrow: "No spreadsheet required",
      plannerPromoTitle: "Let the sketch do the first draft",
      plannerPromoBody:
        "Tell the planner your pace and interests. It hands back a day-by-day starting point you can refine with a real travel designer.",
      plannerPromoCta: "Open the planner",
      stat1Num: "10",
      stat1Label: "Kenyan destinations",
      stat2Num: "3",
      stat2Label: "International add-ons",
      stat3Num: "24h",
      stat3Label: "Designer reply time",
      newsletterPlaceholder: "you@email.com",
      newsletterCta: "Notify me",
      newsletterDone: "You're on the list.",
      footLinks: ["About", "Travel guides", "Press", "Contact", "Privacy"],
    },
    portal: {
      eyebrow: "Beyond Kenya",
      title: "Three more worlds, one booking away",
      subtitle:
        "A small, deliberate set of international add-ons for travelers extending the journey.",
    },
  },
  sw: {
    brand: "Safariline",
    hud: {
      planTrip: "Panga safari yangu",
      menu: "Menyu",
      theme: "Mwonekano",
      dark: "Giza",
      light: "Mwanga",
      scrollHint: "Sogeza chini kuanza safari",
    },
    nav: {
      journey: "Safari",
      planner: "Mchoro wa Ratiba",
      guides: "Miongozo",
      calendar: "Kalenda",
      packages: "Vifurushi",
    },
    chip: {
      addToTrip: "Ongeza kwenye safari",
    },
    booking: {
      eyebrow: "Ombi la kuhifadhi -- bila malipo sasa",
      title: "Panga safari hii",
      subtitle:
        "Tueleze unataka safari ya aina gani. Mpangaji wa safari ataitengeneza kuwa ratiba kamili na kutuma kiungo salama cha malipo baada ya kuthibitisha.",
      destination: "Unakoenda",
      dates: "Tarehe za safari",
      travelers: "Idadi ya wasafiri",
      tier: "Kifurushi",
      tierExplorer: "Mgunduzi",
      tierExplorerDesc: "Safari ya kujitegemea, ya kawaida",
      tierComfort: "Starehe",
      tierComfortDesc: "Faraja na kiongozi, kambi za kati",
      tierSignature: "Kifahari",
      tierSignatureDesc: "Kiongozi binafsi, kambi za kifahari",
      name: "Jina kamili",
      email: "Barua pepe",
      notes: "Kuna jambo lingine tunalopaswa kufahamu? (si lazima)",
      submit: "Tuma ombi la ratiba",
      submitting: "Inatuma ombi...",
      close: "Funga",
      confirmTitle: "Ombi limepokelewa",
      confirmBody:
        "Mpangaji wa safari wa Safariline atajibu ndani ya siku moja ya kazi na ratiba kamili pamoja na kiungo salama cha malipo. Hatuhitaji taarifa za kadi hapa.",
      confirmNote:
        "Hakuna malipo yaliyochukuliwa. Mpangaji wa safari atawasiliana nawe ndani ya siku moja ya kazi kuthibitisha upatikanaji na hatua zinazofuata.",
      confirmDone: "Rudi kwenye safari",
      required: "Inahitajika",
    },
    planner: {
      title: "Mchoro wa Ratiba",
      subtitle: "Chagua mwendo na hamu yako -- pata ratiba ya awali papo hapo.",
      interestLabel: "Nini kinakuvutia?",
      paceLabel: "Siku ngapi?",
      budgetLabel: "Aina ya safari",
      generate: "Tengeneza ratiba yangu",
      regenerate: "Tengeneza tena",
      thinking: "Inatengeneza njia yako...",
      liveBadge: "AI Halisi",
      localBadge: "Mchoro wa Papo Hapo",
      footnote:
        "Imetengenezwa papo hapo kutoka chaguo zako. Ongeza ufunguo wa API kuunganisha AI halisi -- angalia setup.md.",
      close: "Funga",
      days: "siku",
    },
    interests: {
      safari: "Safari na wanyamapori",
      beach: "Fukwe na bahari",
      culture: "Utamaduni na urithi",
      adventure: "Matukio na milima",
      honeymoon: "Fungate na kifahari",
      family: "Safari za familia",
    },
    budgets: {
      explorer: "Mgunduzi",
      comfort: "Starehe",
      signature: "Kifahari",
    },
    closing: {
      guidesEyebrow: "Maelezo ya safari",
      guidesTitle: "Miongozo iliyoandikwa kabla hata kuuliza",
      calendarEyebrow: "Panga kulingana na haya",
      calendarTitle: "Tamasha na misimu maalum",
      calendarNote: "Tarehe ni za muongozo -- thibitisha muda kamili kabla ya kuhifadhi.",
      testiEyebrow: "Imesikika njiani",
      testiTitle: "Wasafiri, kwa maneno yao",
      plannerPromoEyebrow: "Hakuna jedwali linalohitajika",
      plannerPromoTitle: "Acha mchoro ufanye rasimu ya kwanza",
      plannerPromoBody:
        "Mwambie mpangaji mwendo na hamu yako. Atakurudishia mpango wa siku kwa siku unaoweza kuboreshwa na mpangaji halisi wa safari.",
      plannerPromoCta: "Fungua mpangaji",
      stat1Num: "10",
      stat1Label: "Maeneo ya Kenya",
      stat2Num: "3",
      stat2Label: "Maeneo ya kimataifa",
      stat3Num: "24h",
      stat3Label: "Muda wa kujibu",
      newsletterPlaceholder: "wewe@barua.com",
      newsletterCta: "Nijulishe",
      newsletterDone: "Umeorodheshwa.",
      footLinks: ["Kuhusu", "Miongozo", "Habari", "Wasiliana", "Faragha"],
    },
    portal: {
      eyebrow: "Zaidi ya Kenya",
      title: "Dunia tatu zaidi, hatua moja tu",
      subtitle: "Mchanganyiko mdogo, wa makini wa maeneo ya kimataifa kwa wasafiri wanaoongeza safari.",
    },
  },
};

export function t(lang, path) {
  const parts = path.split(".");
  let node = dict[lang] || dict.en;
  for (const p of parts) {
    node = node ? node[p] : undefined;
    if (node === undefined) break;
  }
  if (node === undefined) {
    node = dict.en;
    for (const p of parts) node = node ? node[p] : undefined;
  }
  return node === undefined || node === null ? path : node;
}

export default dict;
