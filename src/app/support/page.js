import Link from "next/link";
import pageStyles from "../../components/EditorialPage.module.css";
import { PRODUCT } from "../../lib/product";
import { Mail, Phone, MapPin } from "lucide-react";
import { pageMetadata } from "../seo";

export const metadata = pageMetadata({
  title: "Support for App and Subscription Help",
  description:
    "Look up MoodMap terms and get help with iOS and Android, store subscriptions, web purchases, privacy and app access. Contact the developer directly.",
  path: "/support",
});

const appTerms = [
  ["Hormones and Capacity", "Hormones explains the estimated changes for that day. Capacity combines the modeled hormone patterns and expected bleeding days into a score. Only she can tell you how much energy she has."],
  ["Daily Brief and Risk Assessment", "The Brief describes how the day might feel for her. The Risk Assessment points out something you could misread, like taking a quiet evening personally."],
  ["Move and WHY", "A Move suggests something you can do, like getting her heating pad ready. Its WHY explains how that could help."],
  ["Command Deck", "Find Moves by category. PLAN covers practical help, READ helps you understand the moment, BOND focuses on closeness and intimacy, and SELF helps you manage your response."],
  ["Science", "Search for a question, read the explanation and follow the source links to the research."],
  ["Calendar notes and reminders", "Save a note on a date and choose when to get a reminder. For example, set a reminder to pick up her favorite tea on your way home."],
];

export default function SupportPage() {
  return (
    <main className={`${pageStyles.page} ${pageStyles.support} relative isolate min-h-screen`}>
      <div className="mx-auto w-full max-w-5xl">
        {/* Header */}
        <header className={pageStyles.supportHeader}>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-3">
            MoodMap Support
          </h1>

          <p className="text-base sm:text-lg text-white/75 leading-relaxed">
            For help with {PRODUCT.name} on iOS or Android, contact {PRODUCT.founder}, the independent developer, using the options below.
          </p>

          <p className="mt-2 text-sm text-white/60">
            We read every message and respond personally. Email is the fastest — Discord works too.
          </p>

          <p className="mt-3"><a className="mm-link" href="#app-terms">Look up a term in the app</a></p>

          {/* At-a-glance (helps reviewers/users immediately) */}
          <p className="mt-4 text-sm text-white/70">
            Email:{" "}
            <a className="mm-link" href={`mailto:${PRODUCT.supportEmail}`}>
              {PRODUCT.supportEmail}
            </a>{" "}
            · Phone:{" "}
            <a className="mm-link" href="tel:+4792997273">
              +47 929 97 273
            </a>
          </p>
        </header>

        {/* Cards */}
        <section className="mt-10 grid gap-6 md:grid-cols-2" aria-label="Support contact options">
          {/* Email */}
          <article className="glass-card glass-card-hover p-6 group">
            <span className="glass-icon">
              <Mail className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </span>
            <h2 className="text-xl font-semibold">Email</h2>
            <p className="mt-1">
              <a className="mm-link" href={`mailto:${PRODUCT.supportEmail}`}>
                {PRODUCT.supportEmail}
              </a>
            </p>
            <div aria-hidden="true" className="glass-gloss" />
          </article>

          {/* Phone */}
          <article className="glass-card glass-card-hover p-6 group">
            <span className="glass-icon">
              <Phone className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </span>
            <h2 className="text-xl font-semibold">Phone</h2>
            <p className="mt-1">
              <a className="mm-link" href="tel:+4792997273">
                +47 929 97 273
              </a>
            </p>
            <div aria-hidden="true" className="glass-gloss" />
          </article>

          {/* Discord */}
          <article className="glass-card glass-card-hover p-6 group md:col-span-1">
            <span className="glass-icon" aria-hidden>
              {/* Discord logo (inline svg) */}
              <svg
                className="h-6 w-6 text-white drop-shadow"
                viewBox="0 0 24 24"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M20.317 4.369A19.791 19.791 0 0016.557 3.5c-.18.333-.37.77-.507 1.12a18.128 18.128 0 00-5.09 0 13.078 13.078 0 00-.517-1.12 19.736 19.736 0 00-3.76.869C3.866 7.363 3.3 10.262 3.5 13.106a19.9 19.9 0 005.965 3.022c.244-.333.465-.686.66-1.056-.363-.139-.716-.308-1.056-.509.089-.064.175-.13.257-.198a13.021 13.021 0 007.256 0c.083.068.169.134.257.198-.34.201-.693.37-1.056.509.195.37.416.723.66 1.056a19.9 19.9 0 005.964-3.022c.336-3.076-.573-5.94-2.296-8.737zM9.438 12.192c-.832 0-1.508-.781-1.508-1.742 0-.96.676-1.742 1.508-1.742.832 0 1.508.781 1.508 1.742 0 .96-.676 1.742-1.508 1.742zm5.125 0c-.832 0-1.508-.781-1.508-1.742 0-.96.676-1.742 1.508-1.742.832 0 1.508.781 1.508 1.742 0 .96-.676 1.742-1.508 1.742z" />
              </svg>
            </span>

            <h2 className="text-xl font-semibold">Discord</h2>
            <p className="mt-1">
              <a
                className="mm-link"
                href="https://discord.gg/eeP9vBK6Vn"
                target="_blank"
                rel="noopener noreferrer"
              >
                Join the MoodMap Lounge
              </a>
            </p>
            <p className="mt-1.5 text-sm text-white/70">
              Chat with us, share feedback, and get early access to updates.
            </p>
            <div aria-hidden="true" className="glass-gloss" />
          </article>

          {/* Legal Address */}
          <article className="glass-card glass-card-hover p-6 group md:col-span-1">
            <span className="glass-icon">
              <MapPin className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </span>
            <h2 className="text-xl font-semibold">Legal address</h2>
            <address className="not-italic leading-relaxed mt-1 text-white/70">
              MoodMap<br />
              Fageråsveien&nbsp;4<br />
              1415&nbsp;Oppegård<br />
              Norway
            </address>
            <div aria-hidden="true" className="glass-gloss" />
          </article>
        </section>

        <section className="mt-8 glass-card p-6 sm:p-7" aria-labelledby="support-billing">
          <h2 id="support-billing" className="text-xl font-semibold">Subscriptions and app access</h2>
          <p className="mt-3 text-white/75 leading-relaxed">{PRODUCT.purchaseSummary} Manage an app-store subscription through the App Store or Google Play account used to purchase it, including billing and cancellation.</p>
          <p className="mt-3 text-white/75 leading-relaxed">{PRODUCT.webPurchaseSummary} To request a new activation link for an existing web purchase, use <Link href="/account" className="mm-link">Recover a web purchase</Link>. For help, email <a className="mm-link" href={`mailto:${PRODUCT.supportEmail}`}>{PRODUCT.supportEmail}</a>.</p>
          <p className="mt-3 text-white/75 leading-relaxed">For an app problem, tell us your device, app version, what you expected, and what happened. Remove personal cycle information from screenshots before sharing them. For privacy requests, see the <Link href="/privacy-policy" className="mm-link">Privacy Policy</Link>.</p>
        </section>

        <section id="app-terms" className="mt-8 glass-card p-6 sm:p-7" aria-labelledby="app-terms-title">
          <h2 id="app-terms-title" className="text-xl font-semibold">What the terms in MoodMap mean</h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-2 sm:gap-x-8">
            {appTerms.map(([term, meaning]) => (
              <div key={term}>
                <dt className="font-semibold">{term}</dt>
                <dd className="mt-1">{meaning}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5">
            <Link className="mm-link" href="/intelligence#hormones-and-capacity">How to read the hormone chart</Link>
            {" · "}
            <Link className="mm-link" href="/pro#moves">See example Moves</Link>
          </p>
        </section>

        {/* Back button */}
        <div className="mt-12 text-center">
          <Link href="/" className="btn-primary">
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
