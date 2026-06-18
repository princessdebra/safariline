import Link from "next/link";

export const metadata = {
  title: "About — Safariline",
  description: "Safariline is a Kenya travel platform built around immersive discovery — plan, dream, and book safaris, coast, and culture across ten Kenyan destinations.",
};

export default function AboutPage() {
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
        <p className="eyebrow">About</p>
        <h1>The Kenya Atlas</h1>
        <p className="lead">
          Safariline is a Kenya travel platform that puts the country's full range — savanna,
          mountain, reef, and old-town coast — in one continuous journey you can explore before
          you book a single flight.
        </p>
      </div>

      <div className="inner-body">
        <h2>Why we built this</h2>
        <p>
          Most travel sites show you a grid of hotels. We wanted something closer to the experience
          of being there — the light changing as you move from Nairobi's skyline into the open
          savanna of the Mara, the altitude dropping as you descend to Diani's reef, the pace
          slowing entirely by the time you reach Lamu.
        </p>
        <p>
          Every destination on Safariline is chosen because it represents a genuinely distinct
          Kenya — not a highlight reel, but a journey with texture and contrast.
        </p>

        <hr className="inner-divider" />
        <h2>How it works</h2>
        <p>
          Browse the journey, pick the legs that pull you in, and use the itinerary sketch to
          get a starting plan in seconds. When you're ready, submit a booking request and a
          travel designer will respond within one business day with verified availability,
          a tailored itinerary, and a secure payment link.
        </p>
        <p>
          No card details are collected on this site. No payment is taken until you've spoken
          to a person and agreed on the details.
        </p>

        <hr className="inner-divider" />
        <h2>Our destinations</h2>
        <div className="inner-grid">
          {[
            { label: "NBO", name: "Nairobi", note: "Urban gateway, Nairobi National Park" },
            { label: "MAA", name: "Maasai Mara", note: "Great Migration, Big Five, balloon safaris" },
            { label: "AMB", name: "Amboseli", note: "Elephant herds, Kilimanjaro backdrop" },
            { label: "TSV", name: "Tsavo", note: "Kenya's largest park, red-dust wilderness" },
            { label: "MTK", name: "Mount Kenya", note: "5,199 m peak, five climate zones" },
            { label: "NVS", name: "Lake Naivasha", note: "Hippos, flamingos, Crescent Island" },
            { label: "HLG", name: "Hell's Gate", note: "Gorge cycling, geothermal springs" },
            { label: "WTM", name: "Watamu", note: "Marine park, coral reef, sea turtles" },
            { label: "DNI", name: "Diani Beach", note: "14 km white sand, kitesurfing, reef" },
            { label: "LAM", name: "Lamu", note: "UNESCO old town, dhow sailing, no cars" },
          ].map((d) => (
            <div className="inner-card" key={d.label}>
              <span className="ic-label">{d.label}</span>
              <h3>{d.name}</h3>
              <p>{d.note}</p>
            </div>
          ))}
        </div>

        <hr className="inner-divider" />
        <h2>Get in touch</h2>
        <p>
          Questions about a trip, a destination, or working with us?{" "}
          <Link href="/contact">Reach out here</Link> and we'll reply within one business day.
        </p>
      </div>
    </div>
  );
}
