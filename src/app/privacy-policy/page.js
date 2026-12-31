// src/app/privacy-policy/page.js
import Link from "next/link";
import pageStyles from "../../components/EditorialPage.module.css";
import { PRODUCT, CONTENT_UPDATES, displayDate } from "../../lib/product";
import appMetricsSchema from "../../lib/app-metrics-schema.json";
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
              MoodMap ENK Skiaker (Norway, organization number 935 224 128) is
              responsible for the personal data we process to run MoodMap, our
              website and support. Contact us at{" "}
              <a className="mm-link" href={`mailto:${PRODUCT.supportEmail}`}>{PRODUCT.supportEmail}</a>.
              Website privacy choices are separate from those in the app.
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
              improve reliability, and respond to support requests.
            </p>
            <ul className="mt-2 list-disc list-inside text-sm text-blue-100 space-y-1.5">
              <li>
                <strong>Subscription checks.</strong> At startup, the app contacts
                RevenueCat to check Premium access and load subscription offers.
                This can happen before you make a sharing choice, even if you
                never buy anything or decline usage sharing. RevenueCat creates a
                random customer ID, stores it on your device and can recognize it
                on later visits. It processes technical information such as app
                and operating system versions, contact times and the country it
                may infer from your IP address.
              </li>
              <li>
                <strong>Purchases and restores.</strong> We use RevenueCat to
                validate store transactions, deliver Premium and restore access.
                When you activate a web purchase, we verify your activation link
                and can connect the customer ID to your web purchase record. We
                also use RevenueCat reports to understand sales, renewals and
                conversion to paid subscriptions. The app stores local status
                markers to help resolve interrupted purchases.
              </li>
              <li>
                <strong>App updates.</strong> The app can check MoodMap and
                Google Play for newer versions. These requests and subscription
                checks run independently of optional usage sharing.
              </li>
              <li>
                <strong>Cycle Settings Stored on Device</strong>: MoodMap may store
                basic cycle settings locally on your device, such as cycle start
                date and preferences, to calculate the daily read. MoodMap does
                not require a partner profile, public account, symptom diary, or
                medical record to provide the core experience. Notes and reminders
                are handled on your device. Notification previews can show text
                on the lock screen, depending on your settings.
              </li>
              <li>
                <strong>Support Information</strong>: If you contact us, we may
                process the email address and message content you choose to send
                so we can respond to your request.
              </li>
            </ul>
            <h3 id="app-usage" className="mt-4 scroll-mt-32 text-base font-semibold">Optional app usage sharing</h3>
            <p className="mt-2 text-sm leading-relaxed">
              <strong>Sharing is off by default.</strong> MoodMap starts
              counting app usage only after you choose to share. If you decline,
              the app remembers your choice on your phone and sends no usage
              report about that choice. You can still use the app and buy Premium.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              With your permission, we use counts to find confusing controls,
              fix errors and understand which features people use. The app can
              count screen visits, swipes, interactions with notifications and
              steps in a purchase.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              If you opt in under the updated sharing notice, the app can also
              count taps on selected controls, including calendar buttons,
              taps on an already selected tab and repeated taps within one
              second. It can count when the end of a WHY explanation appears
              and report how long the explanation was open in broad time ranges.
              We do not record your screen, tap coordinates or keystrokes.
              If you opted in under an earlier notice, updating the app alone
              does not enable these additional counts.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              <strong>Visibility on Today.</strong> With that permission, the
              phone checks whether at least half of a Move or control stays on
              screen for about one second. It can count a later tap on the same
              type of control, such as a WHY button, during that visit. It can
              also count taps on the shortcut to the free Move, even before the
              visibility check finishes. It counts separately when the free
              Move meets the visibility threshold within ten seconds of the
              latest tap during the same visit. These counts cannot tell us
              whether you read a Move.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              <strong>Before a Premium offer.</strong> The phone can categorize
              an offer by the furthest step detected since you opted in, such
              as displaying a free Move, reaching the end of a WHY explanation
              or no recorded step. It uses that category when counting the
              offer and, separately, the first tap on its purchase button.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              <strong>When an offer closes.</strong> Your phone can combine
              actions from one visit into a category, such as leaving while
              prices load. If the purchase button appeared without a tap,
              the phone can count the last type of interaction, such as
              scrolling or switching plans. It groups the time from button
              display to tap or exit into broad ranges. The report contains
              no visit ID or sequence of taps.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              The app can also count purchases by environment. It uses a test
              or production label only when RevenueCat supplies one for a
              confirmed purchase without a trial. Otherwise it records the
              environment as unknown.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              <strong>Additional optional sharing in 5.2.1.</strong> If you accept
              the notice covering app language, performance and review requests,
              the phone can count which parts of Today appear, including locked
              previews, and which scroll thresholds the screen reaches. It uses
              section headings or the beginning of long sections to estimate
              visibility. Jumps can also change the scroll position. It can count
              errors by type, time ranges for opening Today and activating Premium,
              and requests for a store review. It does not collect your rating.
              Updating alone does not expand a previous choice.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              If you accept the notice that mentions update checks, we also
              count their outcomes, update notices displayed, reminders,
              dismissals, taps and whether the phone could open a store link.
              The phone remembers locally whether an update notice appeared or
              a store link opened. The next time it runs a newer version, it
              can count that change in one of those groups, or separately if
              neither happened. This does not tell us what caused the update.
              We also count whether a review request followed a WHY, an action
              on Today or time spent there. Separately, we count taps on
              Rate MoodMap in Settings and whether the phone accepted the
              store link. These totals contain no store URL, individual rating
              or installation ID. Updates, review requests and the link in
              Settings work even when sharing is off.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              For new choices during setup, the phone can group returns by
              the week you chose to share, your app language and actions in
              the first 30 minutes, such as opening a WHY. These counts use
              24-hour intervals from that choice, on days 1, 3, 7 and 30.
              Language totals also cover setup, first feature use and purchase
              steps. The phone can count visible purchase buttons, taps and
              confirmed production purchases by previous feature use.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              <strong>Active installations.</strong> These additional counts start
              only if you accept the notice covering activity dates and access types.
              An earlier choice stays in effect when you update. To see how widely
              features are used, the app keeps local markers for the current day,
              week starting Monday and calendar month, all in UTC. Your phone counts
              this installation at most once per measure in each period. It reports
              first use or a return relative to earlier periods since you opted in.
              Separately, it can report whether you installed the app in that
              period or whether the installation date is unknown. The exact
              installation time stays on your phone. A same-day count shows
              that you installed and used the app on the same UTC date.
              Reinstalling, using another device or opting in again after withdrawal
              can count as a new installation.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              These counts cover activity, visible Moves and WHY explanations,
              the calendar, Science, opening notifications, viewing a Premium offer
              and seeing an available purchase button with a price. The phone sends
              the UTC date of the activity and groups counts by access on first
              use in each period (free, Premium, trial, test or unknown). A
              confirmed purchase that upgrades free access to Premium is counted
              separately. Trials, test purchases and restores do not count as
              upgrades. A change in access does not add another active installation
              in that period. No installation identifier is sent with these counts.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              The phone can count what follows a tap on an app notification,
              including a quick exit, feature use or an offer in the next ten
              minutes and a later visit that day or the next. It does not use
              personal reminders for these counts. The comparisons happen on
              the phone. We receive totals without a user or session identifier.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              With the updated sharing choice, we can compare use and purchases
              for two placements of the Move shortcut. During a test, your phone
              stores only the assigned placement. If you open MoodMap using one
              of our campaign links, we can also compare activity by channel.
              We do not send the link itself. These comparisons cover the next
              ten minutes in the foreground and the outcome of the first
              qualifying offer. They do not identify individual installations.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              After leaving a working offer without trying to buy, you may see
              an optional question. Tapping an answer shares one of six preset
              reasons. We count displays, skips and responses without the plan
              or entry screen. You can skip without losing access. A local timer
              limits the question to once every 30 days on that installation.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              Counts can indicate which screen led to an offer, the plan selected,
              whether prices loaded, the purchase outcome or the type of error
              or delay. They include platform, app version and build. For some
              counts, the app reads the installation time to calculate an age range.
              The phone can count returns on days 1, 3, 7 and 30 after opting in,
              using UTC days. If you opt in during setup, it can also count which
              purchase steps you reach in the next 30 minutes.
              The counts contain no exact timestamps for installation, consent or use.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              These counts exclude IP addresses, user and device IDs, RevenueCat
              customer IDs, transaction IDs, receipts, cycle data, reading IDs,
              selected dates, note and reminder text, search terms, questions
              and notification text. We do not sell your data or use these
              reports for advertising.
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              Your phone remembers your choice. With sharing on, it stores timing
              and progress information to avoid counting milestones twice. Unsent
              counts expire after 24 hours and are discarded when the app next
              processes them. Each upload has a random code. Our database keeps a
              hash of that code for up to 48 hours to detect retries and daily
              totals for up to 90 days from the activity date for active installation
              counts or from receipt for other counts. Separately, we can keep
              monthly summaries of usage, returns and purchase steps for up to
              24 months. These can include breakdowns by platform, release or
              access type. They exclude individual responses,
              link channels, account details and event timestamps.
            </p>
            <details className="mt-3 text-sm leading-relaxed">
              <summary className="cursor-pointer underline">Technical names of optional app usage counters</summary>
              <p className="mt-2 text-sm leading-relaxed">
                These are the counters our server accepts across app versions,
                including older releases. Your version may use only some of them.
                For example, <code>mm_calendar_date_selected</code> counts
                selections without sending the selected date.
              </p>
              <p className="mt-2 text-sm leading-relaxed">
                Each row shows a UTC date, platform, app version, build, counter
                name, source, plan, installation age range, detail category and
                count. For the active installation measures, the date is the day
                of use, even if the upload arrives later. For all other measures,
                the date is the day we received the counts.
              </p>
              <ul className="mt-2 list-disc list-inside text-sm leading-relaxed">
                {[...appMetricsSchema.event].sort().map((name) => (
                  <li key={name}><code style={{ overflowWrap: "anywhere" }}>{name}</code></li>
                ))}
              </ul>
            </details>
            <p className="mt-2 text-sm leading-relaxed">
              Turn off <strong>Share usage data</strong> in Settings at any time
              to withdraw consent. The app stops future sharing and clears pending
              counts and milestones. Withdrawal cannot recall data already received.
              The totals contain no customer identifier that would let us locate
              your contribution. Subscription checks and app updates are separate.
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
                <strong>RevenueCat.</strong> We use this service for subscription
                checks, purchase history and reporting as described above. See{" "}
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
                <strong>Expo.</strong> We build the app with Expo. If your version
                uses Expo Update, update requests can include an installation ID,
                IP address, version information and details of failed launches.
                These requests are independent of usage sharing. See{" "}
                <a
                  href="https://expo.dev/privacy-explained"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-white/40 hover:decoration-white/70"
                >
                  Expo&apos;s privacy overview
                </a>
                .
              </li>
              <li>
                <strong>Vercel.</strong> Our host processes requests to our site
                and services, including optional usage uploads. Network and
                security logs can include the time of the request, IP address
                and estimated location. See{" "}
                <a className="mm-link" href="https://vercel.com/legal/privacy-notice"
                  target="_blank" rel="noopener noreferrer">Vercel&apos;s Privacy Notice</a>.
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
            <p className="mt-3 text-sm leading-relaxed">
              Providers may process data outside the European Economic Area,
              including in the United States. Contact us for details of transfer
              safeguards and how to obtain a copy. The time limits for usage counts
              apply to our analytics database. Billing records, service logs and
              backups have separate retention periods.
            </p>
          </GlassCard>

          <GlassCard id="website">
            <IconRing><BarChart3 className="h-6 w-6 text-white drop-shadow" aria-hidden /></IconRing>
            <h2 className="text-xl sm:text-2xl font-semibold">Website privacy choices</h2>
            <p className="mt-2 text-sm leading-relaxed">Website analytics and referral attribution are separate, optional choices. Both stay off until you choose to enable them. You can browse the site, follow app-store links, and use website checkout with essential storage only.</p>
            <ul className="mt-3 list-disc list-inside text-sm text-blue-100 space-y-2">
              <li><strong>Essential preference storage:</strong> your choice is remembered in this browser for up to 180 days. This preference contains your analytics and referral choices and the time of the choice, without creating a visitor identifier. If browser storage is unavailable, the preference lasts for the current page session. An earlier analytics choice keeps its original expiry; earlier referral choices do not enable the reopened referral service without a new opt-in.</li>
              <li><strong>Optional website analytics:</strong> when enabled and configured, Google Analytics 4 helps us understand page and section views, store-link clicks and visits to Premium. When we compare two versions of a guide, we may save a random A or B label in this tab’s session storage and include it with analytics events on the guide and Premium page. The label identifies the version shown. It contains no notes or choices you make in the examples. Our event collection excludes URL query strings, fragments, email addresses, payment identifiers, and cycle information. Our browser analytics events remain disabled on purchase confirmation, activation, and account pages.</li>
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
              The app uses HTTPS for requests to MoodMap, including usage uploads
              and website purchase activation. Access to our usage report requires
              a private access token. No transmission over the internet is completely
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
              expire. Uninstalling the app does not cancel a subscription. Manage
              a store subscription through the store account you used to buy it.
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
              <li>
                <strong>Other rights.</strong> You may also ask for correction,
                restriction or data portability and withdraw consent at any time.
                You may complain to your local data protection authority or{" "}
                <a className="mm-link" href="https://www.datatilsynet.no/en/"
                  target="_blank" rel="noopener noreferrer">Datatilsynet in Norway</a>.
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
