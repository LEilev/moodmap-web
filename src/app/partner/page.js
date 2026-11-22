import "../polish.css";
import Link from "next/link";
import { PRODUCT } from "../../lib/product";

const PARTNER_PORTAL_URL = "https://moodmap.promotekit.com";
const DESCRIPTION =
  "Visit the MoodMap partner portal for referral links, program terms, and information about website purchases.";

export const metadata = {
  title: "MoodMap partners",
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: {
    title: "Partners | MoodMap",
    description: DESCRIPTION,
    url: "/partner",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Partners | MoodMap",
    description: DESCRIPTION,
  },
};

export default function PartnerPage() {
  return (
    <main className="mm-page mm-v2-page mm-v2-subpage relative isolate overflow-hidden text-white">
      <div aria-hidden="true" className="mm-background-field" />
      <section className="mm-v2-subhero">
        <div className="mm-container">
          <div className="mm-v2-subhero__copy max-w-3xl">
            <span className="mm-section-label">MoodMap</span>
            <h1>Share MoodMap.</h1>
            <p className="mm-v2-subhero__lead">
              Visit our PromoteKit partner portal for referral links and the
              current program terms. Website purchases use Stripe. Referral
              attribution is optional and depends on the visitor’s privacy choices.
            </p>
            <a className="mm-handoff-primary" href={PARTNER_PORTAL_URL} rel="noreferrer">Open partner portal</a>
            <p className="mm-v2-purchase-note">
              Questions about the referral program? Contact{" "}
              <a className="mm-link" href={`mailto:${PRODUCT.supportEmail}`}>{PRODUCT.supportEmail}</a>.
            </p>
            <Link href="/pro" className="mm-v2-secondary-link">Explore MoodMap Premium+</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
