import Link from "next/link";
import GuideOpening, { featureClass } from "../GuideOpening";
import GuideArticle, { GuideRelated, GuideSection, GuideStoreLinks, guideStyles as styles } from "../../../components/GuideArticle";
import { Bell } from "lucide-react";
import feature from "../FeatureGuide.module.css";
import { pageMetadata, articleJsonLd, breadcrumbJsonLd, faqJsonLd, mobileApplicationJsonLd } from "../../seo";
import { SLUG, TITLE, SEO_TITLE, DESCRIPTION, READING_TIME, REFERENCES, FAQ, FREE_FEATURES, PREMIUM_FEATURES } from "./guideData";
import CycleDayExample from "./CycleDayExample";
import { DAILY_EXAMPLES } from "../../../lib/notification-examples.mjs";
import tracker from "./TrackerGuide.module.css";

export const metadata = pageMetadata({ title: SEO_TITLE, description: DESCRIPTION, path: SLUG });

const contents = [
  { href: "#examples", label: "Two days in the app" },
  { href: "#get-started", label: "How to start" },
  { href: "#free-premium", label: "Free and Premium" },
  { href: "#daily-guidance", label: "Daily guidance" },
  { href: "#why-track", label: "Why track her cycle?" },
  { href: "#calendar-guidance", label: "Cycle timing" },
  { href: "#choose-tracker", label: "Choosing a tracker" },
  { href: "#for-partners", label: "For her" },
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
  ["Hormones", "Follow estrogen and progesterone on the chart. Read today’s full explanation of what those changes could mean for her mood, energy or desire."],
  ["Daily Brief", "Preview how the day might feel for her. She could be laughing again and still have cramps."],
  ["Risk Assessment", "See what you might misread. If she wants a quiet evening, she may still want your company."],
  ["Command Deck", "Open today’s free Move for something to say or do. Tap WHY to see why it fits the moment."],
  ["Calendar", "Check estimated dates and save a note about her usual supplies. Add a reminder for the day you’ll be near the store."],
  ["Notifications", <>Get a free insight at your chosen time. Premium adds a practical tip to the same notification. <Link href="/pro#phase-pms" data-mm-placement="guide-preview">See a PMS example →</Link></>],
];

function PlanFeatures({ more = false }) {
  const Heading = more ? "strong" : "h3";
  const items = (list) => more ? list.slice(4) : list.slice(0, 4);
  return (
    <div className={tracker.accessGrid}>
      <div>
        <Heading>Free</Heading>
        {!more && <p>Understand today and get one Move with its WHY.</p>}
        <ul>{items(FREE_FEATURES).map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
      <div>
        <Heading>MoodMap Premium</Heading>
        {!more && <p>See every Move, read ahead and save what worked.</p>}
        <ul>{items(PREMIUM_FEATURES).map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
    </div>
  );
}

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
          <GuideOpening id="examples" path={SLUG} readingTime={READING_TIME}
            label={<><span className={tracker.desktop}>MoodMap for boyfriends &amp; husbands</span><span className={tracker.mobile}>Track her cycle with one date she shares.</span></>}
            heading={<>Period Tracker{" "}<em>for Men</em></>}
            lead={<span className={tracker.desktop}>Track her cycle with one date she shares.</span>}>
            <div className={tracker.date} id="date-at-home">
              <h2>What does a free daily Move look like?</h2>
              <div className={tracker.dateCard}>
                <div className={tracker.day}>
                  <h3>Day 27 · A quieter date</h3>
                  <span><span className={tracker.window}>PMS window · </span>Example</span>
                </div>
                <p className={tracker.quote}>“I still want our date. I just can’t face that restaurant.”</p>
                <p className={tracker.desktop}>Keep the date. Change the plan.</p>
                <div className={tracker.answer}>
                  <strong>Free Move · Bring the date home.</strong>
                  <p>“I still want that date with you. I’ll pick up dinner. Our road trip playlist?”</p>
                </div>
                <p className={tracker.why}><strong>WHY</strong> She wanted a quieter place. Keeping the music you both love makes it feel like a date.</p>
              </div>
            </div>
            <div className={`${feature.actions} ${tracker.intro}`}>
              <strong>One free Move a day, with its WHY.</strong>
              <GuideStoreLinks path={SLUG} compact placement="guide-intro" subscriptionNote="No account needed. She doesn’t need the app." />
            </div>
            <div className={tracker.followUp}>
              <div className={tracker.notification}>
                <p className={tracker.eyebrow}><Bell size={16} aria-hidden="true" /> Day 27 · Free daily insight</p>
                <strong>{DAILY_EXAMPLES.pms.hook}</strong>
                <p>{DAILY_EXAMPLES.pms.body}</p>
                <p className={tracker.note}>That’s the notification. Open Today for your free Move and its WHY.</p>
              </div>
              <div className={tracker.photo}>
                <p className={tracker.eyebrow}>What changes on another day?</p>
                <h3>Day 8 · The photo she wanted down</h3>
                <p><strong>She’s laughing again. Is the photo still up?</strong> She asked you to take it down. Ten minutes later, she’s laughing at your joke.</p>
                <p><strong>Your Move</strong> Take it down. “It’s off my feed. I’ll ask before I post another one of us.”</p>
                <p><strong>WHY</strong> She can be over the argument and still want the photo gone.</p>
                <p className={tracker.note}>Estradiol typically rises during the follicular phase. <SourceNumbers numbers={[4]} /> Her laugh tells you she liked the joke. It can’t tell you whether she changed her mind about the photo.</p>
              </div>
              <div className={tracker.exampleEnd}>
                <p className={tracker.note}>Adapted from two days in a 28-day cycle with five days of bleeding and five PMS days.</p>
                <a href="#get-started">See how to set it up ↓</a>
              </div>
            </div>
          </GuideOpening>
        }>
        <GuideSection id="get-started" title="How can I track my girlfriend’s or wife’s period on my phone?">
          <p><strong>MoodMap works on your own iPhone or Android phone.</strong> She chooses the date. You enter it on your phone. No linked accounts.</p>
          <ol className={tracker.steps}>
            <li><div><h3>Start with one date</h3><p>Enter the first day of her last period or the day she expects her next one. The first day of bleeding is day one. <SourceNumbers numbers={[4]} /></p></div></li>
            <li><div><h3>Add her usual cycle length if you know it</h3><p>Count from the start of one period to the start of the next. You can adjust cycle length, bleeding days and the PMS window for free.</p></div></li>
            <li><div><h3>Read today’s guidance</h3><p>Check her estimated day and phase. The headline and short summary tell you what to look for. Open Hormones to understand what might be behind it.</p></div></li>
          </ol>
          <h3 id="update-a-date">What if her period starts early or late?</h3>
          <p>Open the calendar and tap <strong>New period started</strong>. Confirm today or tap <strong>Choose another date</strong> and set the day bleeding began as day one. MoodMap updates the estimates and alerts. Her usual cycle length stays the same.</p>
          <p><a href="#free-premium">See what’s free ↓</a></p>
        </GuideSection>

        <GuideSection id="free-premium" title="What’s free in MoodMap and what does Premium add?">
          <PlanFeatures />
          <details className={tracker.comparison}>
            <summary>Compare calendar, notifications, PMS, notes and Science</summary>
            <PlanFeatures more />
          </details>
          <div className={tracker.story}>
            <p><strong>PMS guide · Free</strong>Tap “Remember for next PMS” and save a note. It can come back once in the app when the next estimated PMS window starts. It uses one of your three notes. A phone alert is optional with Premium.</p>
            <p><strong>Today · Premium · 5.2.0+</strong>She asked you to play that song twice. Open “Bring the date home” in Today, tap “Remember for next time” and save the title. Your note can show up at the start of the next estimated PMS window.</p>
          </div>
          <p><Link href="/pro#compare">Compare Free and Premium</Link>. Saving from selected Moves in Today requires Premium and version 5.2.0 or later.</p>
          <p className={tracker.note}>Keep using Free for as long as you like. Your app store shows local prices and renewal terms before you subscribe.</p>
          <p><Link href="/learn/support-partner-during-pms#pms-examples">Try six PMS situations</Link> from the free PMS guide in MoodMap 5.2.0 and later.</p>
        </GuideSection>

        <GuideSection id="daily-guidance" title="What does MoodMap tell me each day?">
          <dl className={tracker.featureGrid}>{features.map(([name, description]) => (
            <div key={name}><dt>{name}</dt><dd>{description}</dd></div>
          ))}</dl>
          <p><Link href="/pro#moves">Try four example Moves for the first day of her period</Link>.</p>
          <h3>What’s in a free daily notification?</h3>
          <p id="save-time" className={tracker.anchor}>Choose a time for free cycle insights. Get them every day or let MoodMap pick key days. If you pass the store on your way home, try the end of your workday.</p>
          <CycleDayExample />
          <GuideStoreLinks path={SLUG} placement="guide-inline" title="Get a free daily insight." subscriptionNote="Open Today for your free Move. Premium adds a tip to the notification." />
        </GuideSection>

        <GuideSection id="why-track" title="Why track my partner’s cycle?">
          <p>A little notice can mean picking up her usual period supplies on your way home and saving a second trip.</p>
          <ul>
            <li><strong>Menstruation.</strong> Nausea can accompany cramps. <SourceNumbers numbers={[1]} /> Ask what she can stomach, then handle dinner.</li>
            <li><strong>Ovulation.</strong> Desire can increase around mid-cycle. <SourceNumbers numbers={[2]} /> If she’s flirting, put your phone down and flirt back.</li>
            <li><strong>Luteal phase.</strong> Some women feel drawn to people they’re close to. <SourceNumbers numbers={[3]} /> A quiet evening together may be just what she wants.</li>
          </ul>
          <h3 id="mood-tracker" className={tracker.anchor}>Can I understand my girlfriend’s mood without keeping a diary?</h3>
          <p>MoodMap uses the dates she shares to explain how <Link href="/learn/understanding-her-hormones">hormone changes can affect her mood and energy</Link>. Neither of you needs to log a mood score. If she’s quiet after work, try “Want to tell me about it or take a walk together?” Let her answer guide the evening.</p>
        </GuideSection>

        <GuideSection id="calendar-guidance" title="How can I estimate her cycle phase?">
          <p>The first day of her period is Day 1. Add one to the number of days since it started. If it began 7 days ago, today is Day 8. <SourceNumbers numbers={[4]} /></p>
          <p><Link href="/learn/menstrual-cycle-phases-for-partners">Estimate her phase from the first day of her period</Link>. Use her usual cycle length if she’s shared it.</p>
          <p>Why use her own cycle length? Across 612,613 ovulatory cycles recorded by app users, the average length was 29.3 days. Only about one in eight cycles (≈13%) lasted exactly 28 days. <SourceNumbers numbers={[5]} /></p>
          <p>Ovulation can fall on different days even in two cycles of the same length. <SourceNumbers numbers={[6]} /> <Link href="/learn/menstrual-cycle-phases-for-partners#cycle-variation">See the 28-day example</Link>.</p>
        </GuideSection>

        <GuideSection id="choose-tracker" title="What should I look for in a period tracker for men?">
          <p id="comparison" className={tracker.anchor}>Planning a weekend away? Can you see her estimated PMS window for free? Can you get a heads-up before it starts? MoodMap gives you the calendar for free. Advance Cycle alerts require Premium. <Link href="/learn/best-period-tracking-apps-for-men">Compare period trackers for men</Link>.</p>
          <p>Want to keep your own calendar? <Link href="/learn/moodmap-vs-duosync#compare">Compare MoodMap and DuoSync</Link> to see which calendar features, notifications and reminders you can use for free.</p>
          <p>Already using Flo? See <Link href="/learn/moodmap-vs-flo-for-partners">MoodMap vs Flo for Partners</Link> to decide who updates the dates and what you each see.</p>
        </GuideSection>

        <GuideSection id="for-partners" title="How can I help my boyfriend understand my cycle?">
          <p>Yes. Start with what you wish he understood. For example, “When my cramps start, I’d love it if you handled dinner.” If you choose to share dates, <Link href="/learn/cycle-app-for-my-boyfriend">he can use MoodMap on his phone</Link> and you can keep using whichever app you prefer.</p>
        </GuideSection>

        <GuideSection id="privacy" title="What stays private and how accurate are the estimates?">
          <p>Agree on what she wants to share and who can see reminders on your lock screen. See <Link href="/learn/track-period-without-sharing-an-app">how to track on your own phone without sharing an app</Link>.</p>
          <div id="model-fit" className={tracker.anchor}>
            <p>MoodMap estimates timing from calendar dates. It can’t measure hormone levels, confirm ovulation or tell you how your partner feels. The model shows typical hormone patterns for a natural menstrual cycle.</p>
          </div>
          <p>Read <Link href="/intelligence#model-fit">how MoodMap estimates her cycle</Link> and <Link href="/privacy-policy">MoodMap’s Privacy Policy</Link>.</p>
        </GuideSection>

        <GuideSection id="questions" title="Frequently asked questions">
          <div className={styles.faq}>{FAQ.map((item) => <details key={item.q}><summary>{item.q}</summary><p><FaqAnswer item={item} /></p></details>)}</div>
        </GuideSection>

        <GuideSection id="scientific-references" title="Scientific references">
          <h3>How we put this guide together</h3>
          <p>The references explain the biology. The calendar examples use MoodMap’s timing model. The suggestions for partners are written by <Link href="/about#editorial">MoodMap editorial</Link>.</p>
          <ol className={tracker.references}>{REFERENCES.map(({ number, author, title, url }) => <li key={number} id={`ref-${number}`}><span className={tracker.referenceNumber}>{String(number).padStart(2, "0")}</span><div><strong>{author}</strong> <a href={url} target="_blank" rel="noopener noreferrer">{title}</a></div></li>)}</ol>
        </GuideSection>

        <div id="beyond-period-tracking" className={tracker.anchor}>
          <GuideStoreLinks path={SLUG} title="Track her cycle on your phone." subscriptionNote="Free to use. Optional Premium subscription." />
        </div>
        <GuideRelated items={[
          { href: "/learn/menstrual-cycle-phases-for-partners#everyday-examples", label: "Explore all six cycle windows" },
          { href: "/learn/support-partner-during-pms", label: "Practical support during PMS" },
          { href: "/learn/hormones-attraction-and-intimacy", label: "Hormones, attraction and intimacy" },
          { href: "/learn/best-period-tracking-apps-for-men", label: "Best period trackers for men" },
        ]} />
      </GuideArticle>
    </>
  );
}
