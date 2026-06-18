import Link from "next/link";

export const metadata = {
  title: "Travel Guides — Safariline",
  description: "Essential reading before you go: the Great Migration, packing for Mount Kenya, and navigating Lamu's old town.",
};

const GUIDES = [
  {
    no: "01",
    title: "Reading the Great Migration",
    subtitle: "Maasai Mara · Jul – Oct",
    body: [
      "River crossings don't run on a timetable. The wildebeest move in response to rainfall, grass, and instinct — not a calendar anyone can publish in advance. What you can do is understand the broad rhythm and choose the right week.",
      "The herds enter the Mara from Tanzania's Serengeti in July, usually peaking in August and September. The Mara River crossings — the iconic, chaotic moments where thousands plunge into crocodile-filled water — happen wherever the herds decide to cross, which changes daily.",
      "Stay at least three nights in a camp close to the river. Longer is better. One morning with a good guide positioned at a known crossing point is often all it takes — but the guests who give it a week rarely regret it.",
      "What actually determines a crossing: the density of animals on the bank, a brave individual willing to go first, and the absence of crocodiles on the near bank. Your guide will read these signs better than any app.",
    ],
  },
  {
    no: "02",
    title: "Five climates, one duffel bag",
    subtitle: "Mount Kenya · Year-round",
    body: [
      "Mount Kenya packs equatorial rainforest, bamboo forest, open moorland, alpine desert, and permanent glacier into a single ascent. If you're trekking to Point Lenana (4,985 m) or higher, you will pass through all five in two to three days.",
      "The single most common mistake: not bringing enough warm layers. The summit zone is genuinely cold — below freezing at night, with wind. People who have been in Kenya's coast or savanna for a week before arriving underestimate this completely.",
      "A working packing list: moisture-wicking base layers, a mid-fleece, a waterproof hardshell, thermal gloves, a beanie, and gaiters for the boggy moorland sections. Altitude affects everyone differently — build in an acclimatisation day at the Mountain Lodge or one of the lower huts.",
      "The descent returns you to rainforest humidity fast. Have dry clothes sealed in a bag at the bottom of your pack. The hot shower at the end will be one of the best of your life.",
    ],
  },
  {
    no: "03",
    title: "A first afternoon in Lamu",
    subtitle: "Lamu Old Town · Year-round",
    body: [
      "No cars, no motorcycles, no maps that help. The correct way to arrive in Lamu is to put your phone away for the first hour and simply walk.",
      "The Old Town's alleys are designed to disorient. Tall coral-stone walls on both sides, sudden courtyards, dead ends that open onto a merchant's house. This is not a bug. The layout was built for privacy and shade — it works perfectly for both, and it means you will get lost. Getting lost is the point.",
      "A loose orientation: the seafront is your anchor. The Lamu Fort, the donkey sanctuary, and the main market are all within ten minutes of the waterfront on foot. Everything else radiates inward from there.",
      "Go before 8 am if you want the town quiet. The fish market on the waterfront runs early and is worth the alarm. By midday the alleys heat up and the town slows into an afternoon pace it has maintained for seven centuries. Match it.",
    ],
  },
];

export default function GuidesPage() {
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
        <p className="eyebrow">Travel Guides</p>
        <h1>Before you go</h1>
        <p className="lead">
          Three short reads on timing the Migration, packing for altitude, and finding your
          feet in Lamu's old town.
        </p>
      </div>

      <div className="inner-body">
        {GUIDES.map((g, i) => (
          <div key={g.no}>
            {i > 0 && <hr className="inner-divider" />}
            <p className="eyebrow">{g.no}</p>
            <h2 style={{ marginTop: "12px" }}>{g.title}</h2>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", letterSpacing: "0.08em", color: "var(--ember)", marginBottom: "24px" }}>
              {g.subtitle}
            </p>
            {g.body.map((para, j) => (
              <p key={j}>{para}</p>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
