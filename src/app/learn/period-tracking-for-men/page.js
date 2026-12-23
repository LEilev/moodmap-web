import Link from "next/link";
import GuideOpening, { featureClass } from "../GuideOpening";
import GuideArticle, { GuideRelated, GuideSection, GuideStoreLinks, guideStyles as styles } from "../../../components/GuideArticle";
import { PRODUCT } from "../../../lib/product";
import { pageMetadata, articleJsonLd, breadcrumbJsonLd, faqJsonLd, mobileApplicationJsonLd } from "../../seo";
import { SLUG, TITLE, SEO_TITLE, DESCRIPTION, READING_TIME, REFERENCES, FAQ, FREE_FEATURES, PREMIUM_FEATURES } from "./guideData";
import CycleDayExample from "./CycleDayExample";
import { DAILY_EXAMPLES } from "../../../lib/notification-examples.mjs";
import tracker from "./TrackerGuide.module.css";

export const metadata = pageMetadata({ title: SEO_TITLE, description: DESCRIPTION, path: SLUG });

const contents = [
  { href: "#get-started", label: "How to start" },
  { href: "#examples", label: "Two days in the app" },
  { href: "#free-premium", label: "Free and Premium" },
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
  ["Hormones", "Follow estrogen and progesterone on the chart. Read today’s full explanation of what those changes could mean for her mood, energy or desire."],
  ["Daily Brief", "Preview how the day might feel for her. She could be laughing again and still have cramps."],
  ["Risk Assessment", "See what you might misread. If she wants a quiet evening, she may still want your company."],
  ["Command Deck", "Open today’s free Move for something to say or do. Tap WHY to see why it fits the moment."],
  ["Calendar", "Check estimated dates and save a note about her usual supplies. Add a reminder for the day you’ll be near the store."],
  ["Notifications", <>Get a free insight at your chosen time. Premium adds a practical tip to the same notification. <Link href="/pro#phase-pms" data-mm-placement="guide-preview">See a PMS example →</Link></>],
];

const subscriptionNote = "Free to use. Optional MoodMap Premium subscription.";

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
            lead={<>Start with one date she shares. See what might feel different today and <strong>get one free Move with the reason it helps.</strong></>}
            actions={<GuideStoreLinks path={SLUG} compact placement="guide-intro" subscriptionNote="No account needed. She can keep her own app." />}>
            <CycleDayExample />
          </GuideOpening>
        }>
        <GuideSection id="get-started" title="Can I Track My Girlfriend’s or Wife’s Period on My Phone?">
          <p><strong>Yes. MoodMap works on your own iPhone or Android phone.</strong> If she’s happy to share her cycle dates, you can get started without linking accounts or asking her to keep a daily diary.</p>
          <ol className={tracker.steps}>
            <li><div><h3>Start with one date</h3><p>Enter the first day of her last period or the day she expects her next one. The first day of bleeding is day one. <SourceNumbers numbers={[4]} /></p></div></li>
            <li><div><h3>Add her usual cycle length if you know it</h3><p>Count from the start of one period to the start of the next. You can adjust cycle length, bleeding days and the PMS window for free.</p></div></li>
            <li><div><h3>Read today’s guidance</h3><p>Check her estimated day and phase. The headline and short summary tell you what to look for. Open Hormones to understand what might be behind it.</p></div></li>
          </ol>
          <h3 id="update-a-date">What if her period starts early or late?</h3>
          <p>Open the calendar and tap <strong>New period started</strong>. Confirm today or tap <strong>Choose another date</strong> and set the day bleeding began as day one. MoodMap updates the estimates and alerts. Her usual cycle length stays the same.</p>
        </GuideSection>

        <GuideSection id="examples" title="What Changes Between Day 8 and Day 27?">
          <p>Her period started a week ago. It’s Day 8. Your notification says “{DAILY_EXAMPLES.follicular.hook}” and you open MoodMap.</p>
          <div className={tracker.story}>
            <p><strong>Hormones</strong>Estradiol typically rises in the follicular phase while progesterone stays low. <SourceNumbers numbers={[4]} /></p>
            <p><strong>Daily Brief</strong>A bad five minutes may stop taking the whole evening hostage. If you got something wrong, own it, then bring back the warmth and humor she loves about you.</p>
            <p><strong>Your Move</strong>She’s laughing again. Did you take the picture down?</p>
          </div>
          <p>She asked you to take a photo of her off your feed. Ten minutes later she’s laughing at something you said. Check what happened in between.</p>
          <p><b>Tap WHY.</b> If the picture is still up, how long does she have to stay upset for you to take her seriously?</p>
          <p>Take it down. “It’s down. I’ll check with you before I post one of us again.”</p>
          <h3 id="date-at-home">Day 27. She still wants the date.</h3>
          <p>“I’ve been looking forward to tonight all week. I just can’t face that restaurant.”</p>
          <div className={tracker.story}>
            <p><b>Free notification</b><br />{DAILY_EXAMPLES.pms.hook} {DAILY_EXAMPLES.pms.body}</p>
            <p><b>Today · Less Noise. Still You.</b><br />A quieter evening doesn’t have to be a colder one.</p>
            <p><b>PLAN · Bring the date home.</b><br />“I still want that date with you. Want me to bring dinner home? I’ve got the playlist from our first road trip.”</p>
          </div>
          <p><b>Why it helps.</b> “We can just stay in” might sound like you’re canceling. Telling her what you still want to do together keeps the date alive.</p>
          <p><b>With Premium in version 5.2.0</b> you can tap “Remember for next time” on selected Moves in Today. Save the name of the song she asked you to play twice. The note can show up in the app at the start of the next estimated PMS window.</p>
          <p><Link href="/learn/support-partner-during-pms#pms-examples">Try six PMS situations</Link> from the free PMS guide in MoodMap 5.2.0.</p>
          <p className={tracker.note}>Adapted from two days in a 28-day cycle with five days of bleeding and five PMS days. You get one complete Move and its WHY for free each day.</p>
        </GuideSection>

        <GuideSection id="free-premium" title="Is There a Free Period Tracker for Men?">
          <p>Yes. <strong>You can keep using MoodMap for free.</strong> Update the calendar when her period starts and the estimates adjust automatically.</p>
          <div className={tracker.accessGrid}>
            <div><h3>Free</h3><ul>{FREE_FEATURES.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>
            <div><h3>MoodMap Premium</h3><ul>{PREMIUM_FEATURES.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>
          </div>
          <p className={tracker.note}><Link href="/pro#compare">Compare Free and Premium</Link>. Your app store shows local prices and subscription terms.</p>
        </GuideSection>

        <GuideSection id="daily-guidance" title="What Does MoodMap Tell Me Each Day?">
          <p>Choose a time for free cycle insights on your phone. Get them every day or let MoodMap pick key days. If you pass the store on your way home, try the end of your workday.</p>
          <p>If she texts you about cramps, you’ve got a specific offer ready. “I’m making dinner tonight. Want me to pick up a heat pack on my way home?”</p>
          <dl className={tracker.featureGrid}>{features.map(([name, description]) => (
            <div key={name}><dt>{name}</dt><dd>{description}</dd></div>
          ))}</dl>
          <p id="save-time" className={tracker.anchor}><Link href="/pro#moves">Try four example Moves for the first day of her period</Link>.</p>
          <GuideStoreLinks path={SLUG} placement="guide-inline" title="Read today’s hormone explanation for free." subscriptionNote={subscriptionNote} />
        </GuideSection>

        <GuideSection id="why-track" title="Why Should Men Track Their Partner’s Menstrual Cycle?">
          <p>Think about the difference between buying her usual period supplies on your way home and making a second trip after she’s run out. A little notice can save both of you a lot of trouble.</p>
          <h3>What does relationship advice based on her cycle look like?</h3>
          <ul>
            <li><strong>Menstruation.</strong> Nausea and fatigue can accompany cramps. If she’s feeling sick, check what she can stomach before you sort out dinner. <SourceNumbers numbers={[1]} /></li>
            <li><strong>Ovulation.</strong> Desire can increase around mid-cycle. If she’s flirting, put your phone down, hold her gaze and flirt back. <SourceNumbers numbers={[2]} /></li>
            <li><strong>Luteal phase.</strong> Some women feel a stronger pull toward people they’re close to. A quiet evening together might be exactly what she had in mind. <SourceNumbers numbers={[3]} /></li>
          </ul>
          <h3 id="mood-tracker" className={tracker.anchor}>Can I understand my girlfriend’s mood without keeping a diary?</h3>
          <p>MoodMap uses the dates she shares to explain how <Link href="/learn/understanding-her-hormones">hormone changes can affect her mood and energy</Link>. Neither of you needs to log a mood score. If she’s quiet after work, try “Want to tell me about it or take a walk together?” Let her answer guide the evening.</p>
        </GuideSection>

        <GuideSection id="calendar-guidance" title="How Do I Know Which Phase of Her Menstrual Cycle She's In?">
          <p>Start with the date her last period began or the date she expects the next one. Add her usual cycle length if you know it. MoodMap estimates the current day and groups its guidance into six windows. Explore <Link href="/learn/menstrual-cycle-phases-for-partners#everyday-examples">all six windows and what they mean for partners</Link>.</p>
          <p>Why use her own cycle length? Across 612,613 ovulatory cycles recorded by app users, the average length was 29.3 days. Only about one in eight cycles (≈13%) lasted exactly 28 days. <SourceNumbers numbers={[5]} /></p>
          <p>Ovulation can fall on different days even in two cycles of the same length. <SourceNumbers numbers={[6]} /> See how MoodMap estimates when ovulation may occur in <Link href="/learn/menstrual-cycle-phases-for-partners#cycle-variation">a 28-day cycle</Link>.</p>
        </GuideSection>

        <GuideSection id="choose-tracker" title="What Makes a Good Period Tracker for Men?">
          <p id="comparison" className={tracker.anchor}>Planning a weekend away? Can you see her estimated PMS window for free? Can you get a heads-up before it starts? MoodMap gives you the calendar for free. Advance Cycle alerts require Premium. <Link href="/learn/best-period-tracking-apps-for-men">Compare period trackers for men</Link>.</p>
          <p>Want to keep your own calendar? <Link href="/learn/moodmap-vs-duosync#compare">Compare MoodMap and DuoSync</Link> to see which calendar features, notifications and reminders you can use for free.</p>
          <p>Already using Flo? See <Link href="/learn/moodmap-vs-flo-for-partners">MoodMap vs Flo for Partners</Link> to decide who updates the dates and what you each see.</p>
        </GuideSection>

        <GuideSection id="for-partners" title="Can I Help My Boyfriend Understand My Menstrual Cycle?">
          <p>Yes. Start with what you wish he understood. For example, “When my cramps start, I’d love it if you handled dinner.” If you choose to share dates, <Link href="/learn/cycle-app-for-my-boyfriend">he can use MoodMap on his phone</Link> and you can keep using whichever app you prefer.</p>
        </GuideSection>

        <GuideSection id="privacy" title="Privacy and Cycle Estimates">
          <p>Agree on what she wants to share and who can see reminders on your lock screen. See <Link href="/learn/track-period-without-sharing-an-app">how to track on your own phone without sharing an app</Link>.</p>
          <div id="model-fit" className={tracker.anchor}>
            <p>MoodMap shows typical hormone patterns for her estimated cycle day. The model follows a natural menstrual cycle and uses the dates she shares to time your daily guidance.</p>
          </div>
          <p>Read <Link href="/intelligence#model-fit">how MoodMap estimates her cycle</Link> and <Link href="/privacy-policy">MoodMap’s Privacy Policy</Link>.</p>
        </GuideSection>

        <GuideSection id="questions" title="Frequently Asked Questions">
          <div className={styles.faq}>{FAQ.map((item) => <details key={item.q}><summary>{item.q}</summary><p><FaqAnswer item={item} /></p></details>)}</div>
        </GuideSection>

        <GuideSection id="scientific-references" title="Scientific References">
          <p>These studies explain the biology behind the guide. MoodMap turns those findings into practical suggestions for partners.</p>
          <ol className={tracker.references}>{REFERENCES.map(({ number, author, title, url }) => <li key={number} id={`ref-${number}`}><span className={tracker.referenceNumber}>{String(number).padStart(2, "0")}</span><div><strong>{author}</strong> <a href={url} target="_blank" rel="noopener noreferrer">{title}</a></div></li>)}</ol>
        </GuideSection>

        <div id="beyond-period-tracking" className={tracker.anchor}>
          <GuideStoreLinks path={SLUG} title="Track her cycle on your own phone." subscriptionNote={subscriptionNote} />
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
