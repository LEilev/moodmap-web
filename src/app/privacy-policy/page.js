// src/app/privacy-policy/page.js
import Link from "next/link";
import pageStyles from "../../components/EditorialPage.module.css";
import { PRODUCT, CONTENT_UPDATES, displayDate } from "../../lib/product";
import PrivacyPolicyContents from "../../components/PrivacyPolicyContents";
import { pageMetadata } from "../seo";
import {
  Database,
  BarChart3,
  Share2,
  Shield,
  Trash2,
  HeartOff,
  Bell,
  CheckCircle2,
  RefreshCcw,
  Mail,
} from "lucide-react";

export const metadata = pageMetadata({
  title: "Privacy Policy for MoodMap Data and Billing",
  description:
    "Read how MoodMap handles privacy, local cycle data, support messages, subscriptions, analytics, app store billing, and user rights.",
  path: "/privacy-policy",
});

const toc = [
  { id: "section1", label: "1. Information We Collect and Store" },
  { id: "section2", label: "2. How We Use Your Data" },
  { id: "section3", label: "3. Third-Party Services" },
  { id: "website", label: "Website privacy choices" },
  { id: "section4", label: "4. Data Security" },
  { id: "section5", label: "5. Data Deletion" },
  { id: "section6", label: "6. No Medical Records or Medical Test Results" },
  { id: "section7", label: "7. Email Notifications (Optional)" },
  { id: "section8", label: "8. Your Rights" },
  { id: "section9", label: "9. Changes to This Policy" },
  { id: "section10", label: "10. Contact Us" },
];

// UI helpers (matcher Pro/Support)
function IconRing({ children }) {
  return (
    <span
      className={pageStyles.legalIcon}
    >
      {children}
    </span>
  );
}

function GlassCard({ id, children }) {
  return (
    <article
      id={id}
      className={pageStyles.legalCard}
    >
      {children}
    </article>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <main className={`${pageStyles.page} ${pageStyles.legal} relative isolate min-h-screen`}>
      {/* Hero */}
      <section className={pageStyles.legalHero}>
        <div className={pageStyles.legalWidth}>
          <div className={pageStyles.legalDate}>
            <span>Updated: {displayDate(CONTENT_UPDATES["/privacy-policy"])}</span>
          </div>
          <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold tracking-tight">
            Privacy Policy for MoodMap™
          </h1>
        </div>
      </section>

      {/* TOC – desktop glasskort + mobil collapsible */}
      <section className="px-6 pb-8">
        <div className="mx-auto max-w-4xl">
          {/* Mobile: collapsible */}
          <details className={`${pageStyles.legalToc} sm:hidden`}>
            <summary className="list-none cursor-pointer select-none px-4 py-3 font-semibold">
              <span
                className={pageStyles.tocToggle}
              >
                Jump to section
              </span>
            </summary>
            <nav
              className="px-4 pb-3 pt-2"
              role="navigation"
              aria-label="Table of contents"
              data-pp-toc
            >
              <ul className="space-y-1.5">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="block rounded-md px-2 py-1 text-sm text-blue-100
                                 hover:text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2
                                 focus-visible:outline-offset-2 focus-visible:outline-blue-300
                                 transition-colors duration-200"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </details>

          {/* Desktop: glasskort med liste */}
          <nav
            className={`${pageStyles.legalToc} hidden sm:block`}
            role="navigation"
            aria-label="Table of contents"
            data-pp-toc
          >
            <div className="mb-2 text-sm font-semibold text-white/90">
              Table of contents
            </div>
            <ul className="grid grid-cols-2 gap-y-1.5">
              {toc.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="inline-block rounded-md px-2 py-1 text-sm text-blue-100
                               hover:text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2
                               focus-visible:outline-offset-2 focus-visible:outline-blue-300
                               transition-colors duration-200"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {/* Content */}
      <section className="px-6 pb-16">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Intro – juridisk tekst (ordrett) */}
          <GlassCard id="intro">
            <p className="text-sm mb-4">
              <strong>Last updated:</strong> <time dateTime={CONTENT_UPDATES["/privacy-policy"]}>{displayDate(CONTENT_UPDATES["/privacy-policy"])}</time>
            </p>
            <p className="text-sm leading-relaxed">
              MoodMap is committed to protecting your privacy. This Privacy Policy
              explains how we collect, use, and safeguard information when you
              use the MoodMap app, website, or support. The website
              choices described below are separate from settings in the mobile app.
            </p>
          </GlassCard>

          {/* 1 */}
          <GlassCard id="section1">
            <IconRing>
              <Database className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </IconRing>
            <h2 className="text-xl sm:text-2xl font-semibold">
              1. Information We Collect and Store
            </h2>
            <p className="mt-2 text-sm leading-relaxed">
              We collect and store limited information to provide the app, validate purchases,
              improve reliability, and respond to support requests:
            </p>
            <ul className="mt-2 list-disc list-inside text-sm text-blue-100 space-y-1.5">
              <li>
                <strong>Purchases and subscriptions.</strong> RevenueCat processes
                purchase history and identifiers to validate purchases, restore
                Premium and manage subscriptions. Its subscription reports help us
                understand sales and renewals. These services operate independently
                of optional app usage sharing.
              </li>
              <li>
                <strong>App Information and Performance (Crash Logs)</strong>: We
                collect crash logs through Expo to monitor app performance,
                diagnose issues, and improve stability. This data is optional and
                used solely for analytics.
              </li>
              <li>
                <strong>Cycle Settings Stored on Device</strong>: MoodMap may store
                basic cycle settings locally on your device, such as cycle start
                date and preferences, to calculate the daily read. MoodMap does
                not require a partner profile, public account, symptom diary, or
                medical record to provide the core experience.
              </li>
              <li>
                <strong>Support Information</strong>: If you contact us, we may
                process the email address and message content you choose to send
                so we can respond to your request.
              </li>
            </ul>
            <h3 className="mt-4 text-base font-semibold">Optional app usage sharing</h3>
            <p className="mt-2 text-sm leading-relaxed">
              Sharing is off by default. If you turn on <strong>Share usage data</strong>,
              the app starts counting how often people open screens, use features,
              interact with MoodMap notifications or reach each step of a purchase.
              You can use the app and buy Premium with sharing off.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              MoodMap receives counts such as how often Risk leads to a Premium offer,
              which plan people select, whether a purchase succeeds or fails and
              where delays or errors occur. Counts are grouped by platform, app
              version and build, and time since installation. Our hosting service
              may process network information such as your IP address to receive
              the request. We exclude IP addresses from the counters.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              These reports exclude user and device IDs, transaction IDs, receipts,
              cycle data, reading IDs, profiles, personal reminders, notes,
              search queries, questions and notification text. We do not sell your
              data or use these reports for advertising.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              Your phone stores your choice and remembers which milestones it has
              counted. Unsent counts expire after 24 hours and are discarded when
              the app next processes them. Each upload gets a random, single-batch
              code. We keep a fingerprint of the code for up to 48 hours to avoid
              counting retries twice. Daily totals expire after 90 days.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              Turn off <strong>Share usage data</strong> in Settings at any time
              to stop future sharing and clear the counts waiting on your phone.
              We cannot identify and remove your contribution from totals already
              combined with other counts. Website privacy choices are separate.
            </p>
          </GlassCard>

          {/* 2 */}
          <GlassCard id="section2">
            <IconRing>
              <BarChart3 className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </IconRing>
            <h2 className="text-xl sm:text-2xl font-semibold">
              2. How We Use Your Data
            </h2>
            <p className="mt-2 text-sm leading-relaxed">
              We use the collected data for the following purposes:
            </p>
            <ul className="mt-2 list-disc list-inside text-sm text-blue-100 space-y-1.5">
              <li>
                <strong>App Functionality</strong>: To process in-app purchases,
                validate transactions, and ensure the app functions as intended.
              </li>
              <li>
                <strong>Analytics</strong>: To monitor app performance, understand
                usage patterns, improve reliability, and improve the user
                experience.
              </li>
              <li>
                <strong>Support</strong>: To answer support, billing, privacy, or
                deletion requests you send to us.
              </li>
            </ul>
          </GlassCard>

          {/* 3 */}
          <GlassCard id="section3">
            <IconRing>
              <Share2 className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </IconRing>
            <h2 className="text-xl sm:text-2xl font-semibold">
              3. Third-Party Services
            </h2>
            <p className="mt-2 text-sm leading-relaxed">
              MoodMap uses the following third-party services, which may collect
              data as described in their own privacy policies:
            </p>
            <ul className="mt-2 list-disc list-inside text-sm text-blue-100 space-y-1.5">
              <li>
                <strong>RevenueCat</strong>: Used to manage in-app purchases and
                subscriptions. RevenueCat collects purchase history and device
                identifiers. For more information, see{" "}
                <a
                  href="https://www.revenuecat.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-white/40 hover:decoration-white/70"
                >
                  RevenueCat&apos;s Privacy Policy
                </a>
                .
              </li>
              <li>
                <strong>Expo</strong>: Used for app development and monitoring.
                Expo may collect crash logs and device identifiers for reliability
                and analytics purposes. For more information, see{" "}
                <a
                  href="https://expo.dev/privacy-explained"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-white/40 hover:decoration-white/70"
                >
                  Expo&apos;s Privacy Policy
                </a>
                .
              </li>
              <li>
                <strong>Upstash.</strong> MoodMap uses Upstash to store the daily
                totals and temporary duplicate checks for optional app usage sharing.
                See{" "}
                <a
                  href="https://upstash.com/trust/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-white/40 hover:decoration-white/70"
                >
                  Upstash&apos;s Privacy Policy
                </a>
                .
              </li>
            </ul>
          </GlassCard>

          <GlassCard id="website">
            <IconRing><BarChart3 className="h-6 w-6 text-white drop-shadow" aria-hidden /></IconRing>
            <h2 className="text-xl sm:text-2xl font-semibold">Website privacy choices</h2>
            <p className="mt-2 text-sm leading-relaxed">Website analytics and referral attribution are separate, optional choices. Both stay off until you choose to enable them. You can browse the site, follow app-store links, and use website checkout with essential storage only.</p>
            <ul className="mt-3 list-disc list-inside text-sm text-blue-100 space-y-2">
              <li><strong>Essential preference storage:</strong> your choice is remembered in this browser for up to 180 days. This preference contains your analytics and referral choices and the time of the choice, without creating a visitor identifier. If browser storage is unavailable, the preference lasts for the current page session. An earlier analytics choice keeps its original expiry; earlier referral choices do not enable the reopened referral service without a new opt-in.</li>
              <li><strong>Optional website analytics:</strong> when enabled and configured, Google Analytics 4 helps us understand page visits and actions such as store-link and Premium clicks. Our event collection excludes URL query strings, fragments, email addresses, payment identifiers, and cycle information. Our browser analytics events remain disabled on purchase confirmation, activation, and account pages.</li>
              <li><strong>Analytics cookies:</strong> after you allow analytics, Google Analytics uses <code>_ga</code> to distinguish visitors and <code>{"_ga_<id>"}</code> to maintain session state. Google’s default expiry is two years; browser limits may shorten it. These cookies are separate from the 180-day privacy preference. Withdrawing analytics consent removes these analytics cookies from this site. See <a className="mm-link" href="https://support.google.com/analytics/answer/11397207?hl=en" target="_blank" rel="noopener noreferrer">Google’s cookie documentation</a>.</li>
              <li><strong>Optional referral attribution:</strong> with your permission, PromoteKit runs on public website pages and may use browser storage to recognize the partner link you followed. When its referral identifier is available, we include that identifier with your Stripe checkout so a website purchase can be attributed to a partner. You can buy without referral attribution; a blocked or unavailable referral service does not prevent checkout. The referral script does not run on purchase confirmation, activation, account, or partner pages. Withdrawing this choice removes accessible PromoteKit storage from this site.</li>
              <li><strong>Browser privacy signals:</strong> Global Privacy Control and Do Not Track keep both optional website services off. Choose <strong>Privacy choices</strong> in the footer to review or withdraw your choices at any time. Withdrawing consent stops future optional collection; it does not automatically delete information already received by a service.</li>
              <li><strong>App subscriptions:</strong> Premium subscriptions are available in the app through the App Store or Google Play. The store shows local prices and terms before purchase and handles billing through your store account. The mobile-app purchase services described above continue to apply.</li>
              <li><strong>Website purchases:</strong> Stripe hosts website checkout and processes payment and billing details, including the email address you provide. MoodMap uses purchase records to validate access, connect the subscription to RevenueCat, and provide activation and billing support. The checkout shows the current price and subscription terms before purchase. Optional referral attribution is separate from the processing needed to complete and support a purchase. See <a className="mm-link" href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">Stripe’s Privacy Policy</a>.</li>
            </ul>
            <p className="mt-3 text-sm leading-relaxed">For website analytics service-provider details, see <a className="mm-link" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google’s Privacy Policy</a>. For access or deletion questions, contact <a className="mm-link" href={`mailto:${PRODUCT.supportEmail}`}>{PRODUCT.supportEmail}</a>.</p>
          </GlassCard>

          {/* 4 */}
          <GlassCard id="section4">
            <IconRing>
              <Shield className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </IconRing>
            <h2 className="text-xl sm:text-2xl font-semibold">4. Data Security</h2>
            <p className="mt-2 text-sm leading-relaxed">
              All data collected is encrypted in transit using HTTPS to ensure
              secure transmission. We take reasonable measures to protect your
              data, but no method of transmission over the internet is completely
              secure.
            </p>
          </GlassCard>

          {/* 5 */}
          <GlassCard id="section5">
            <IconRing>
              <Trash2 className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </IconRing>
            <h2 className="text-xl sm:text-2xl font-semibold">5. Data Deletion</h2>
            <p className="mt-2 text-sm leading-relaxed">
              You have the right to request the deletion of your personal data. To
              submit a data deletion request, please contact us at{" "}
              <a
                href="mailto:support@moodmap-app.com"
                className="underline decoration-white/40 hover:decoration-white/70"
              >
                support@moodmap-app.com
              </a>
              . We handle requests under applicable privacy laws and work with our
              service providers to delete personal data where required. Section 1
              explains how to clear pending usage counts and when combined totals
              expire.
            </p>
          </GlassCard>

          {/* 6 */}
          <GlassCard id="section6">
            <IconRing>
              <HeartOff className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </IconRing>
            <h2 className="text-xl sm:text-2xl font-semibold">6. No Medical Records or Medical Test Results</h2>
            <p className="mt-2 text-sm leading-relaxed">
              MoodMap does not ask for symptom diaries, diagnoses, medical records,
              fertility treatment data, or hormone test results. MoodMap uses
              period dates and cycle settings to time daily relationship guidance.
              See <Link href="/terms#section3" className="underline">Health Information</Link> in our Terms.
            </p>
          </GlassCard>

          {/* 7 */}
          <GlassCard id="section7">
            <IconRing>
              <Bell className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </IconRing>
            <h2 className="text-xl sm:text-2xl font-semibold">
              7. Email Notifications (Optional)
            </h2>
            <p className="mt-2 text-sm leading-relaxed">
              If you sign up for notifications, your email address will be securely
              stored and used only to inform you about app updates or releases. You
              can unsubscribe at any time by following the instructions in the
              notification emails.
            </p>
          </GlassCard>

          {/* 8 */}
          <GlassCard id="section8">
            <IconRing>
              <CheckCircle2 className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </IconRing>
            <h2 className="text-xl sm:text-2xl font-semibold">8. Your Rights</h2>
            <p className="mt-2 text-sm leading-relaxed">
              Depending on your location, you may have the following rights
              regarding your data:
            </p>
            <ul className="mt-2 list-disc list-inside text-sm text-blue-100 space-y-1.5">
              <li>
                <strong>Access</strong>: Request a copy of the data we hold about
                you.
              </li>
              <li>
                <strong>Deletion</strong>: Request the deletion of your data.
              </li>
              <li>
                <strong>Objection</strong>: Object to certain types of data
                processing.
              </li>
            </ul>
            <p className="mt-3 text-sm leading-relaxed">
              To exercise these rights, please contact us at{" "}
              <a
                href="mailto:support@moodmap-app.com"
                className="underline decoration-white/40 hover:decoration-white/70"
              >
                support@moodmap-app.com
              </a>
              .
            </p>
          </GlassCard>

          {/* 9 */}
          <GlassCard id="section9">
            <IconRing>
              <RefreshCcw className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </IconRing>
            <h2 className="text-xl sm:text-2xl font-semibold">
              9. Changes to This Policy
            </h2>
            <p className="mt-2 text-sm leading-relaxed">
              We may update this Privacy Policy from time to time. Any changes will
              be reflected on this page, and the &quot;Last updated&quot; date will
              be revised accordingly. We encourage you to review this policy
              periodically.
            </p>
          </GlassCard>

          {/* 10 */}
          <GlassCard id="section10">
            <IconRing>
              <Mail className="h-6 w-6 text-white drop-shadow" aria-hidden />
            </IconRing>
            <h2 className="text-xl sm:text-2xl font-semibold">10. Contact Us</h2>
            <p className="mt-2 text-sm leading-relaxed">
              If you have any questions or concerns about this Privacy Policy or our
              data practices, please contact us at{" "}
              <a
                href="mailto:support@moodmap-app.com"
                className="underline decoration-white/40 hover:decoration-white/70"
              >
                support@moodmap-app.com
              </a>
              .
            </p>
          </GlassCard>

          {/* Avsluttende setning (ordrett) */}
          <GlassCard id="closing">
            <p className="text-sm leading-relaxed">
              Using MoodMap does not turn on optional sharing. You can review
              your app choice in Settings and your website choices in the footer.
            </p>
          </GlassCard>

          {/* Kontakt-CTA + Back to app */}
          <div className="pt-2 text-center">
            <a
              href="mailto:support@moodmap-app.com?subject=Privacy%20question"
              className={pageStyles.primaryLink}
            >
              Email us about privacy
            </a>
            <div className="mt-4">
              <Link
                href="/"
                className="inline-block text-sm underline decoration-white/40 hover:decoration-white/70"
              >
                ← Back to the app
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PrivacyPolicyContents sectionIds={toc.map(({ id }) => id)} />
    </main>
  );
}
