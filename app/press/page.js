import Link from "next/link";

export const metadata = {
  title: "Press — Safariline",
  description: "Media enquiries, press kit, and brand assets for Safariline — The Kenya Atlas.",
};

export default function PressPage() {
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
        <p className="eyebrow">Press</p>
        <h1>Media & press</h1>
        <p className="lead">
          For editorial coverage, interview requests, brand assets, or partnership enquiries,
          reach out directly. We aim to respond to all press enquiries within 48 hours.
        </p>
      </div>

      <div className="inner-body">
        <h2>Press contact</h2>
        <p>
          All media enquiries go to{" "}
          <a href="mailto:debiiie.kip@gmail.com">debiiie.kip@gmail.com</a>. Please include
          your publication, deadline, and the nature of the request in your first message.
        </p>

        <hr className="inner-divider" />
        <h2>About Safariline</h2>
        <p>
          Safariline is a Kenya travel platform that reimagines how people discover and book
          East African journeys. Ten destinations — from Nairobi's urban edge to Lamu's
          14th-century old town — are presented as a single continuous journey, letting
          travellers explore the full range of Kenya before committing to a single leg.
        </p>
        <p>
          Bookings are handled by human travel designers who respond within one business day
          with verified availability and a tailored itinerary. No payment is collected online.
        </p>

        <hr className="inner-divider" />
        <h2>Key facts</h2>
        <div className="inner-grid">
          {[
            { label: "Destinations", name: "10 Kenyan + 3 international", note: "Nairobi to Lamu, plus Zanzibar, Dubai & Cape Town" },
            { label: "Booking model", name: "Request, then confirm", note: "No online payment — a designer confirms availability first" },
            { label: "Response time", name: "Within 24 hours", note: "All booking requests answered on the next business day" },
            { label: "Languages", name: "English & Swahili", note: "Full bilingual experience across all content" },
          ].map((f) => (
            <div className="inner-card" key={f.label}>
              <span className="ic-label">{f.label}</span>
              <h3>{f.name}</h3>
              <p>{f.note}</p>
            </div>
          ))}
        </div>

        <hr className="inner-divider" />
        <h2>Brand assets</h2>
        <p>
          Logo files, destination photography, and brand guidelines are available on request.
          Email <a href="mailto:debiiie.kip@gmail.com">debiiie.kip@gmail.com</a> with the
          subject line <em>Press kit request</em>.
        </p>
      </div>
    </div>
  );
}
