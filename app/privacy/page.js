import Link from "next/link";

export const metadata = {
  title: "Privacy — Safariline",
  description: "How Safariline collects, uses, and protects your personal information.",
};

const UPDATED = "June 2025";

export default function PrivacyPage() {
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
        <p className="eyebrow">Privacy policy</p>
        <h1>Your data</h1>
        <p className="lead">
          Last updated {UPDATED}. We keep this short and plain-language because we believe
          you should be able to read it in under five minutes.
        </p>
      </div>

      <div className="inner-body">
        <h2>What we collect</h2>
        <p>
          When you submit a booking or contact request we collect your name, email address,
          the destination you expressed interest in, your preferred travel dates, number of
          travellers, and any notes you include. This is the minimum needed to reply to you
          with a relevant itinerary.
        </p>
        <p>
          If you sign up for journey updates via the newsletter form, we store your email
          address only. We do not share it with third parties or use it for advertising.
        </p>
        <p>
          We do not collect payment information. No card numbers, bank details, or billing
          addresses are ever entered on this site.
        </p>

        <hr className="inner-divider" />
        <h2>How we use it</h2>
        <p>
          Booking and enquiry data is used solely to respond to your request. A travel designer
          will contact you using the email address you provided. We do not sell, rent, or trade
          your information with any third party.
        </p>
        <p>
          We may retain your details for up to 12 months after your last interaction in order
          to follow up on ongoing trip planning. You can ask us to delete your data at any time.
        </p>

        <hr className="inner-divider" />
        <h2>Cookies</h2>
        <p>
          We use a single local-storage key to remember your theme (dark or light) and language
          preference across visits. This is not a tracking cookie — it stores no personal
          information and is never sent to any server.
        </p>
        <p>
          We do not use advertising cookies, cross-site tracking, or analytics that identify
          individual users.
        </p>

        <hr className="inner-divider" />
        <h2>Third-party services</h2>
        <p>
          Booking confirmation emails are delivered via{" "}
          <a href="https://resend.com" target="_blank" rel="noopener noreferrer">Resend</a>.
          Your name and email address are transmitted to Resend solely for the purpose of
          delivering these emails. Resend's privacy policy is available on their website.
        </p>
        <p>
          Destination photography is served from Unsplash's CDN. Unsplash may log standard
          request metadata (IP address, browser type) as part of normal CDN operation.
        </p>

        <hr className="inner-divider" />
        <h2>Your rights</h2>
        <p>
          You may request access to, correction of, or deletion of any personal data we hold
          about you at any time. To make a request, email{" "}
          <a href="mailto:debiiie.kip@gmail.com">debiiie.kip@gmail.com</a> with the subject
          line <em>Data request</em>. We will respond within 7 business days.
        </p>

        <hr className="inner-divider" />
        <h2>Changes to this policy</h2>
        <p>
          If we make material changes we will update the date at the top of this page. We will
          not retroactively reduce your privacy rights without explicit notice.
        </p>
        <p>
          Questions? <Link href="/contact">Contact us here</Link> or email{" "}
          <a href="mailto:debiiie.kip@gmail.com">debiiie.kip@gmail.com</a>.
        </p>
      </div>
    </div>
  );
}
