import Link from "next/link";
import { CreditCard, Mail, Plus, Smartphone } from "lucide-react";
import { InfoPage, Topic, ui } from "../../components/InfoPage";
import { PRODUCT } from "../../lib/product";
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "../seo";

const path = "/support";
const description = "Contact MoodMap support or find help with Premium, billing, reminders, notifications, cycle dates and privacy on iPhone and Android.";
export const metadata = pageMetadata({ title: "MoodMap Support", description, path });

const schemas = [
  {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": absoluteUrl(path),
    url: absoluteUrl(path),
    name: "MoodMap Support",
    description,
    inLanguage: "en",
    about: { "@id": PRODUCT.siteUrl + "#organization" },
    isPartOf: { "@id": PRODUCT.siteUrl + "#website" },
  },
  breadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Support", href: path }]),
];

const appTerms = [
  ["Hormones and Capacity", "Today’s free explanation covers typical hormone changes and how they might affect her energy. Premium adds “A closer look” on selected days. Capacity combines that pattern with expected bleeding days into a score you can use when making plans."],
  ["Daily Brief and Risk Assessment", "The Brief describes how the day might feel for her. The Risk Assessment points out something you could misread, like taking a quiet evening personally. You can preview both for free."],
  ["Move and WHY", "A Move suggests something you can do, like getting her heating pad ready. Its WHY explains how that could help."],
  ["Command Deck", "Find Moves by category. PLAN covers practical help, READ helps you understand the moment, BOND focuses on closeness and intimacy, and SELF helps you manage your response."],
  ["Science", "You can search all 94 questions, read 18 core answers and follow links to the research for free. Premium opens all 94 answers."],
  ["Calendar notes and reminders", "Save up to three notes for free. You can add a one-time reminder to an ordinary calendar note. A note saved from PMS support counts toward the same limit and comes back in the app. Premium adds phone alerts for PMS notes, unlimited notes and reminders that can repeat by cycle."],
];

function Answer({ id, title, children }) {
  return (
    <details className={ui.answer} id={id}>
      <summary>{title}<Plus size={19} aria-hidden="true" /></summary>
      <div className={ui.body}>{children}</div>
    </details>
  );
}

export default function SupportPage() {
  return (
    <>
      {schemas.map(schema => (
        <script key={schema["@type"]} type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      ))}
      <InfoPage support label="MoodMap support" title={<>How can we <em>help?</em></>}
        intro={<>
          <p className={ui.lead}>Tell us what happened and which phone and app version you’re using. Leave out personal cycle dates and payment details.</p>
          <a className={ui.mail} href={`mailto:${PRODUCT.supportEmail}`}><Mail size={21} aria-hidden="true" />{PRODUCT.supportEmail}</a>
        </>}>
        <div className={ui.columns}>
          <Topic id="support-billing" icon={CreditCard} title="Premium & billing">
            <Answer title="I paid for Premium. How do I restore it?">
              <p>Sign in to the same Apple or Google account you used to subscribe. In MoodMap, go to <strong>Settings → Your Plan → Restore purchases</strong>.</p>
              <p>Purchased on our website? <Link href="/account">Request a new activation link</Link> using your purchase email.</p>
            </Answer>
            <Answer title="How do I cancel my subscription?">
              <p>Manage your subscription where you bought it. Follow the steps for the <a href="https://support.apple.com/en-us/118428">App Store</a> or <a href="https://support.google.com/googleplay/answer/7018481?hl=en">Google Play</a>.</p>
              <p>For a website subscription, <a href={`mailto:${PRODUCT.supportEmail}?subject=Cancel%20web%20subscription`}>email support</a> from the address you used at checkout.</p>
            </Answer>
            <Answer title="Where can I request a refund?">
              <p>Check the receipt to see who billed you. For a store purchase, see <a href="https://support.apple.com/en-us/118223">Apple’s refund instructions</a> or <a href="https://support.google.com/googleplay/answer/2479637?hl=en">Google Play’s refund options</a>.</p>
              <p>For a website purchase, <a href={`mailto:${PRODUCT.supportEmail}?subject=Website%20purchase`}>contact MoodMap support</a>. Please don’t send a card number.</p>
            </Answer>
            <Answer title="I bought Premium on the website. What now?">
              <p>Open your activation email on the phone where you use MoodMap. If you can’t find the email, <Link href="/account">recover your web purchase</Link>.</p>
              <p>{PRODUCT.webPurchaseSummary}</p>
            </Answer>
          </Topic>
          <Topic id="app-help" icon={Smartphone} title="Using MoodMap">
            <Answer title="What can I use without a subscription?">
              <p>Track her cycle, log a new period and adjust the cycle, period and PMS lengths for free. The calendar shows her estimated next period, PMS window, ovulation and fertile window.</p>
              <p>In version 5.2.0, open the PMS window and choose “Remember for next PMS” to open a note. Check the suggested date for the start of the next window before saving. The note can appear in Today without sending a phone notification. <Link href="/learn/support-partner-during-pms#pms-examples">Try six PMS situations</Link>.</p>
              <p>Read today’s full hormone explanation, explore the chart and get a daily Move with its WHY. You can also turn on free daily notifications, set personal reminders and read selected Science answers. <Link href="/pro#compare">Compare Free and Premium</Link></p>
            </Answer>
            <Answer title="How do I correct a period date?">
              <p>In <strong>Calendar</strong>, tap <strong>New period started</strong>. Confirm today or tap <strong>Choose another date</strong> and select the first day of bleeding. MoodMap updates the estimates and keeps the usual cycle length.</p>
              <p><Link href="/intelligence#how-the-model-works">How the calendar works</Link></p>
            </Answer>
            <Answer title="How do I save a Move for next time?">
              <p>In version 5.2.0, open a Move in Today with Premium. Selected Moves offer a shortcut to a note or reminder. If you see <strong>Remember for next time</strong>, tap it, edit the suggestion, check the date and save. For other Moves, you can write your own note in Calendar.</p>
            </Answer>
            <Answer title="Why am I missing notifications?">
              <p>Go to <strong>Settings → Notifications</strong>. Check <strong>All notifications</strong>, then check <strong>Daily notification</strong> and <strong>Preferred time</strong>. If permission is blocked, tap <strong>Open device settings</strong>.</p>
              <p>For a free insight each day, choose <strong>Every day</strong>. With <strong>Selected days</strong>, MoodMap picks the days. Automatic Cycle and Risk alerts require Premium.</p>
              <p>Under <strong>Controls and status</strong>, check <strong>Quiet hours</strong> and <strong>Pause notifications</strong>. Then open <strong>Delivery status</strong> and tap <strong>Refresh schedule</strong>.</p>
            </Answer>
            <Answer title="Can I hide notes on my lock screen?">
              <p>Yes. In <strong>Settings → Notifications</strong>, find <strong>Personal Reminders</strong> and tap <strong>Manage notes</strong>. Turn off <strong>Show note text on the lock screen</strong>.</p>
              <p>To keep other alerts discreet too, turn on <strong>Hide notification details</strong> in Notifications. <Link href="/privacy-policy">Read the Privacy Policy</Link>.</p>
            </Answer>
            <Answer id="app-terms" title={<span id="app-terms-title">What do the terms in MoodMap mean?</span>}>
              <dl className={ui.terms}>
                {appTerms.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}
              </dl>
              <p><Link href="/intelligence#hormones-and-capacity">Read the chart</Link> · <Link href="/pro#moves">See example Moves</Link></p>
            </Answer>
          </Topic>
        </div>

        <section className={ui.contact} data-nosnippet="" aria-label="Business contact">
          <Answer id="contact-details" title="Business contact details">
            <address>
              <span>Lars Eilev Skiaker</span>
              <span>Fageråsveien 4, 1415 Oppegård, Norway</span>
              <a href="tel:+4792997273">+47 929 97 273</a>
            </address>
          </Answer>
        </section>
      </InfoPage>
    </>
  );
}
