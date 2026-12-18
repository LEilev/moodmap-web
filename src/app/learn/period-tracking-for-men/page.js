import Link from "next/link";
import GuideOpening, { featureClass } from "../GuideOpening";
import GuideArticle, { GuideRelated, GuideSection, GuideStoreLinks, guideStyles as styles } from "../../../components/GuideArticle";
import { PRODUCT } from "../../../lib/product";
import { OG_IMAGE_SRC, articleJsonLd, breadcrumbJsonLd, faqJsonLd, mobileApplicationJsonLd } from "../../seo";
import { SLUG, TITLE, SEO_TITLE, DESCRIPTION, READING_TIME, REFERENCES, FAQ, FREE_FEATURES, PREMIUM_FEATURES } from "./guideData";
import CycleDayExample from "./CycleDayExample";
import tracker from "./TrackerGuide.module.css";

export const metadata = {
  title: SEO_TITLE,
  description: DESCRIPTION,
  alternates: { canonical: SLUG },
  openGraph: { title: `${SEO_TITLE} | MoodMap`, description: DESCRIPTION, url: SLUG, type: "article", images: [OG_IMAGE_SRC] },
  twitter: { card: "summary_large_image", title: `${SEO_TITLE} | MoodMap`, description: DESCRIPTION, images: [OG_IMAGE_SRC] },
};

const contents = [
  { href: "#get-started", label: "How to start" },
  { href: "#free-premium", label: "Free and Premium" },
  { href: "#examples", label: "A day in the app" },
  { href: "#daily-guidance", label: "Daily guidance" },
  { href: "#why-track", label: "Why track her cycle?" },
  { href: "#calendar-guidance", label: "Cycle timing" },
  { href: "#choose-tracker", label: "Choosing a tracker" },
  { href: "#privacy", label: "Privacy and estimates" },
  { href: "#questions", label: "Common questions" },
  { href: "#scientific-references", label: "Scientific references" },
];

function SourceNumbers({ numbers }) {
  return <span className={tracker.cite}>[{numbers.map((number, index) => (
    <span key={number}>{index > 0 ? ", " : ""}<a href={`#ref-${number}`} aria-label={`Scientific reference ${number}`}>{number}</a></span>
  ))}]</span>;
}

function FaqAnswer({ item }) {
  if (item.link) {
    const start = item.a.indexOf(item.link.text);
    return <>{item.a.slice(0, start)}<Link href={item.link.href}>{item.link.text}</Link>{item.a.slice(start + item.link.text.length)}</>;
  }
  return item.a.split(/(\[\d+(?:,\s*\d+)*\])/g).map((part, index) => /^\[\d/.test(part)
    ? <SourceNumbers key={index} numbers={part.slice(1, -1).split(/,\s*/).map(Number)} /> : part);
}

const features = [
  ["Hormones", "See how estrogen and progesterone typically change around this point in the cycle."],
  ["Daily Brief", "Read how those changes might show up in an ordinary moment, from a slow morning to a sudden burst of energy."],
  ["Risk Assessment", "Spot an easy mistake, like taking a quiet evening personally, before you react."],
  ["Command Deck", "Each Move suggests something you can do and explains why it helps. PLAN handles logistics, READ helps you interpret the moment, BOND covers flirting and intimacy, and SELF focuses on your response."],
  ["Calendar", "Check estimated dates, save a note and set a reminder to pick up her usual supplies."],
  ["Notifications", "Choose when to get a daily insight on your phone. Premium adds a practical tip to the notification."],
];

const subscriptionNote = "Free to download. Optional MoodMap Premium subscription.";

export default function PeriodTrackingForMenPage() {
  const app = mobileApplicationJsonLd(SLUG);
  const schemas = [
    { ...articleJsonLd({ path: SLUG, headline: TITLE, description: DESCRIPTION }), about: { "@id": app["@id"] }, citation: REFERENCES.map(({ author, title, url }) => ({ "@type": "ScholarlyArticle", name: title, url, description: author })) },
    breadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Guides", href: "/learn" }, { name: TITLE, href: SLUG }]),
    faqJsonLd(FAQ),
    app,
  ];
  return (
    <>
      {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />)}
      <GuideArticle path={SLUG} title={TITLE} pageClassName={`${featureClass} ${tracker.page}`} contents={contents}
        opening={
          <GuideOpening path={SLUG} readingTime={READING_TIME} label="MoodMap for boyfriends & husbands"
            heading={<>Period Tracker{" "}<em>for Men</em></>}
            lead={<>Enter the date her last period began and her usual cycle length. Get a daily hormone update and <strong>one practical tip.</strong></>}
            actions={<GuideStoreLinks path={SLUG} compact placement="guide-intro" subscriptionNote="Free to start. She doesn’t need the app." />}>
            <CycleDayExample />
          </GuideOpening>
        }>
        <GuideSection id="get-started" title="Can I Track My Girlfriend’s or Wife’s Period on My Phone?">
          <p><strong>Yes. MoodMap works on your own iPhone or Android phone.</strong> If she’s happy to share her cycle dates, you can get started without linking accounts or asking her to keep a daily diary.</p>
          <ol className={tracker.steps}>
            <li><div><h3>Enter the first day of her last period</h3><p>Count the day bleeding started as day one. <SourceNumbers numbers={[4]} /></p></div></li>
            <li><div><h3>Set her usual cycle length</h3><p>Count from the start of one period to the start of the next. You can also adjust the number of bleeding days and the PMS window.</p></div></li>
            <li><div><h3>Read today’s guidance</h3><p>Open the app for today’s explanation and a practical Move. If you’d like a reminder, choose a time for your daily notification.</p></div></li>
          </ol>
          <h3 id="update-a-date">What if her period starts early or late?</h3>
          <p>Open the calendar and tap <strong>New period started</strong>. Confirm today or tap <strong>Choose another date</strong> and set the day bleeding began as day one. MoodMap updates the estimates and alerts. Her usual cycle length stays the same.</p>
        </GuideSection>

        <GuideSection id="free-premium" title="Is There a Free Period Tracker for Men?">
          <p>Yes. You can keep using MoodMap for free for as long as you like.</p>
          <div className={tracker.accessGrid}>
            <div><h3>Free</h3><ul>{FREE_FEATURES.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>
            <div><h3>MoodMap Premium</h3><ul>{PREMIUM_FEATURES.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>
          </div>
          <p className={tracker.note}><Link href="/pro#compare">Compare Free and Premium</Link>. Your app store shows local prices and subscription terms.</p>
        </GuideSection>

        <GuideSection id="examples" title="What Could Day 8 Look Like?">
          <p>Imagine her period started a week ago. That makes today day eight. In this example the bleeding has stopped, and she’s talking about getting out of the house again.</p>
          <div className={tracker.story}>
            <p><strong>Hormones</strong>During the follicular phase, estradiol typically rises while progesterone stays low. <SourceNumbers numbers={[4]} /></p>
            <p><strong>Daily Brief</strong>She’s mentioned that little Italian place twice. If she sounds excited about going, take the hint.</p>
            <p><strong>Your Move</strong>“I found us a table for Friday at seven. Want to try it?”</p>
          </div>
          <p>The calendar gives you a reason to pay attention. Her enthusiasm tells you whether the idea fits.</p>
          <p className={tracker.note}>The day and notification examples illustrate how MoodMap works. Actual wording and timing vary. The chocolate example draws on a review of average food intake across cycle phases. Individual appetite varies. <SourceNumbers numbers={[7]} /></p>
        </GuideSection>

        <GuideSection id="daily-guidance" title="What Does MoodMap Tell You Each Day?">
          <p>She can keep the tracker she likes. MoodMap helps you decide what to do with the dates she shares. If she texts you about cramps, you’ve got a specific offer ready. “I’m making dinner tonight. Want me to pick up a heat pack on my way home?”</p>
          <dl className={tracker.featureGrid}>{features.map(([name, description]) => (
            <div key={name}><dt>{name}</dt><dd>{description}</dd></div>
          ))}</dl>
          <p id="save-time" className={tracker.anchor}><Link href="/pro#moves">Try four example Moves for the first day of her period</Link>.</p>
          <GuideStoreLinks path={SLUG} placement="guide-inline" title="Try your first daily Move." subscriptionNote={subscriptionNote} />
        </GuideSection>

        <GuideSection id="why-track" title="Why Should Men Track Their Partner’s Menstrual Cycle?">
          <p>Think about the difference between buying her usual period supplies on your way home and making a second trip after she’s run out. A little notice can save both of you a lot of trouble.</p>
          <p>Her cycle can also give you clues about what to ask her.</p>
          <ul>
            <li><strong>Menstruation.</strong> Nausea and fatigue can accompany cramps. If she’s feeling sick, check what she can stomach before you sort out dinner. <SourceNumbers numbers={[1]} /></li>
            <li><strong>Ovulation.</strong> Desire can increase around mid-cycle. If she’s flirting, give her your full attention. A date alone can’t tell you what she wants. <SourceNumbers numbers={[2]} /></li>
            <li><strong>Luteal phase.</strong> Some women feel a stronger pull toward people they’re close to. A quiet evening together might be exactly what she had in mind. <SourceNumbers numbers={[3]} /></li>
          </ul>
        </GuideSection>

        <GuideSection id="calendar-guidance" title="How Do I Know Which Phase of Her Menstrual Cycle She's In?">
          <p>Start with her period date and usual cycle length. MoodMap estimates the current day and groups its guidance into six windows. Explore <Link href="/learn/menstrual-cycle-phases-for-partners#everyday-examples">all six windows and what they mean for partners</Link>.</p>
          <p>Why use her own cycle length? Across 612,613 ovulatory cycles recorded by app users, the average length was 29.3 days. Only about one in eight cycles (≈13%) lasted exactly 28 days. <SourceNumbers numbers={[5]} /></p>
          <p>Ovulation timing can vary even when two cycles have the same length. Dates alone can’t confirm when it happened. <SourceNumbers numbers={[6]} /> See <Link href="/learn/menstrual-cycle-phases-for-partners#cycle-variation">a 28-day cycle at a glance</Link>.</p>
        </GuideSection>

        <GuideSection id="choose-tracker" title="What Makes a Good Period Tracker for Men?">
          <p id="comparison" className={tracker.anchor}>If you just want a reminder, your phone’s calendar may be enough. For daily advice or a shared calendar, <Link href="/learn/best-period-tracking-apps-for-men">compare period trackers for men</Link>.</p>
          <p>Already using Flo? See <Link href="/learn/moodmap-vs-flo-for-partners">MoodMap vs Flo for Partners</Link> to decide who updates the dates and what you each see.</p>
        </GuideSection>

        <GuideSection id="for-partners" title="Can I Help My Boyfriend Understand My Menstrual Cycle?">
          <p>Yes. Start with what you wish he understood. For example, “When my cramps start, I’d love it if you handled dinner.” If you choose to share dates, he can use MoodMap on his phone and you can keep using whichever app you prefer.</p>
        </GuideSection>

        <GuideSection id="privacy" title="Privacy, Cycle Estimates and Individual Differences">
          <p>Agree on what she wants to share and who can see reminders on your lock screen. See <Link href="/learn/track-period-without-sharing-an-app">how to track on your own phone without sharing an app</Link>.</p>
          <div id="model-fit" className={tracker.anchor}>
            <p>The natural-cycle model may be unsuitable during pregnancy, postpartum changes, highly irregular cycles or when hormonal contraception suppresses ovulation.</p>
            <p>MoodMap does not measure individual hormone concentrations, confirm ovulation or provide contraception, fertility planning or medical diagnosis.</p>
          </div>
          <p>Read <Link href="/intelligence#model-fit">how MoodMap estimates her cycle</Link> and <Link href="/privacy-policy">MoodMap’s Privacy Policy</Link>.</p>
        </GuideSection>

        <GuideSection id="questions" title="Frequently Asked Questions">
          <div className={styles.faq}>{FAQ.map((item) => <details key={item.q}><summary>{item.q}</summary><p><FaqAnswer item={item} /></p></details>)}</div>
        </GuideSection>

        <GuideSection id="scientific-references" title="Scientific References">
          <p>The scientific publications inform the biological explanations. The practical relationship examples represent MoodMap&apos;s editorial applications.</p>
          <ol className={tracker.references}>{REFERENCES.map(({ number, author, title, url }) => <li key={number} id={`ref-${number}`}><span className={tracker.referenceNumber}>{String(number).padStart(2, "0")}</span><div><strong>{author}</strong> <a href={url} target="_blank" rel="noopener noreferrer">{title}</a></div></li>)}</ol>
        </GuideSection>

        <div id="beyond-period-tracking" className={tracker.anchor}>
          <GuideStoreLinks path={SLUG} title="Get tomorrow’s reminder on your phone." subscriptionNote={subscriptionNote} />
        </div>
        <GuideRelated items={[
          { href: "/learn/menstrual-cycle-phases-for-partners", label: "Menstrual cycle phases explained for partners" },
          { href: "/learn/support-partner-during-pms", label: "Practical support during PMS" },
          { href: "/learn/hormones-attraction-and-intimacy", label: "Hormones, attraction and intimacy" },
          { href: "/learn/best-period-tracking-apps-for-men", label: "Best period trackers for men" },
        ]} />
      </GuideArticle>
    </>
  );
}
