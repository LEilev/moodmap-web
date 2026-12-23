import { Fragment } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import GuideArticle, { GuideFAQ, GuideRelated, GuideSection, GuideStoreLinks } from "../../../components/GuideArticle";
import { PUBLIC_PAGES, CONTENT_UPDATES, displayDate } from "../../../lib/product";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageMetadata } from "../../seo";
import GuideHeroImage from "../GuideHeroImage";
import { featureClass } from "../GuideOpening";
import { Comparison } from "../PartnerGuide";
import copy from "./comparison.json";
import { DayExamples, Guides, References } from "./DayExamples";
import { DemoLink, SectionViews } from "./GuideInteractions";
import s from "./Comparison.module.css";

const path = "/learn/moodmap-vs-duosync";
const { title, description } = PUBLIC_PAGES.find(item => item.path === path);
const date = CONTENT_UPDATES[path];
const priceCheckedOn = "2026-12-23";
const comparisonCheckedOn = "2026-12-19";
const name = "MoodMap vs DuoSync";
export const metadata = pageMetadata({ title, description, path });

const schemas = [
  {
    ...articleJsonLd({ path, headline: name + " — What’s free?", description }),
    citation: copy.sources.map(({ title, url }) => ({ "@type": "CreativeWork", name: title, url })),
  },
  breadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Guides", href: "/learn" }, { name, href: path }]),
  faqJsonLd(copy.faq),
];

const contents = [
  { href: "#day-26", label: "Three days of MoodMap Free" },
  { href: "#compare", label: "Features & prices" },
  { href: "#reminders", label: "Reminders" },
  { href: "#choice", label: "Which app to choose" },
  { href: "#questions", label: "Common questions" },
  { href: "#sources", label: "Sources" },
];

const related = [
  { href: "/learn/best-period-tracking-apps-for-men", label: "Compare MoodMap, DuoSync, Flo and Clue" },
  { href: "/learn/period-tracking-for-men", label: "How to set up a period tracker for men" },
];

function Opening() {
  return (
    <header className={s.hero}>
      <div>
        <p className={s.kicker}><Heart size={16} fill="currentColor" aria-hidden="true" />Period trackers for men</p>
        <h1>{name} <em>What’s free?</em></h1>
        <p className={s.lead}><strong>MoodMap includes a full cycle calendar, hormone charts and daily notifications for free.</strong> DuoSync offers a free timeline and daily suggestions. Its full calendar and advance phase alerts require Premium. <References ids={[5]} /></p>
        <div className={s.actions}>
          <DemoLink day={26}>Explore MoodMap Free <span aria-hidden="true">↓</span></DemoLink>
          <a href="#compare">Compare features &amp; prices <span aria-hidden="true">↓</span></a>
        </div>
        <div className={s.free}>
          <h2>MoodMap Free · No time limit</h2>
          <ul>
            <li><strong>PMS support.</strong> <Link href="/learn/support-partner-during-pms#pms-examples">Try six PMS situations</Link> from MoodMap’s collection of 60. In version 5.2.0, each day in the free PMS window includes six.</li>
            <li><strong>Plan ahead.</strong> See her estimated next period, PMS, ovulation and fertile window. Update the start date, cycle length, bleeding days and PMS window.</li>
            <li><strong>Understand today.</strong> See her estimated day and phase. Read the full hormone explanation, <DemoLink chart>explore five curves</DemoLink> and use <button popoverTarget="capacity">Capacity</button> to plan your evening.</li>
            <li><strong>Know what to do.</strong> Preview the Daily Brief and Risk Assessment. Get a daily Move with its full WHY and explore eight topics in the <button popoverTarget="pms-guide">PMS guide</button>.</li>
            <li><strong>Get a heads-up.</strong> Pick a time for daily insights. Save up to three calendar notes, each with an optional one-time reminder.</li>
            <li><strong>Check the science.</strong> Search 94 questions, open the original sources and read 18 core answers plus the daily pick when available.</li>
          </ul>
        </div>
        <p className={s.setup}>Both apps work on your phone with dates she shares. She doesn’t need to install anything.</p>
        <p className={s.byline}><Link href="/about#editorial">MoodMap editorial</Link> · <time dateTime={date}>{displayDate(date)}</time></p>
      </div>
      <DemoLink day={28} className={s.art}>
        <span className={s.picture} data-art="hug">
          <GuideHeroImage src="/home/little-closer.webp" width={1000} height={1000} />
        </span>
        <span className={s.caption}>Day 28 · The early dog walk</span>
        <q>If the dog starts pacing at six, an offer at six fifteen has limited appeal.</q>
        <strong>Explore Day 28 <span aria-hidden="true">↓</span></strong>
      </DemoLink>
    </header>
  );
}

function FeatureTable() {
  const rows = copy.rows.map(({ label, features }) => [
    label,
    ...features.map(({ text, refs }) => <Fragment key={text}>{text} <References ids={refs} /></Fragment>),
  ]);
  return (
    <GuideSection id="compare" title="MoodMap vs DuoSync at a glance">
      <p>We make MoodMap. We compared our free and paid features with DuoSync’s published guides, app listings and screenshots. <a href="#sources">How we checked</a></p>
      <p><strong>MoodMap costs $3.99 a month and DuoSync costs $9.99.</strong> Both yearly plans cost $29.99 in the US App Store. <References ids={[1, 2]} /></p>
      <div className={s.table} data-guide-milestone="comparison">
        <Comparison headers={["Feature", "MoodMap", "DuoSync"]} rows={rows} />
      </div>
      <p className={s.note}>US iPhone prices checked {displayDate(priceCheckedOn)}. Check your store for local pricing and current offers. Both apps are also available on Android.</p>
      <p><DemoLink day={26}>Try three days of MoodMap Free</DemoLink> or <a href="#download">get the app</a>.</p>
      <h3>What does MoodMap Premium add?</h3>
      <p>On Friday, you can look ahead to Saturday’s date. Read the full Daily Brief and Risk Assessment, then pick the kind of help you want. PLAN handles the logistics. READ helps you catch a misunderstanding. BOND gives you a way to get closer. SELF puts the focus on your own reaction.</p>
      <p>In version 5.2.0, Premium lets you save a note directly from selected Moves in Today. Premium also unlocks all 94 Science answers, unlimited notes, reminders that can follow her cycle, a tip in your daily notification and optional Cycle and Risk alerts. <References ids={[3]} /></p>
    </GuideSection>
  );
}

function Sources() {
  return (
    <GuideSection id="sources" title="How we compared the apps">
      <p>We checked publisher descriptions, release notes and store examples on {displayDate(comparisonCheckedOn)}. We rechecked US iPhone prices on {displayDate(priceCheckedOn)}. We used MoodMap’s English app text and cycle model for the three days. The layout and charts are adapted for this guide. Each curve uses its own modeled peak as a reference.</p>
      <p>DuoSync’s Day 26 suggestion comes from its Google Play screenshots. Our DuoSync comparison uses public material. We haven’t tested its paid plan on a phone.</p>
      <p>The appetite notification rounds a study average of 168 extra calories a day in the luteal phase compared with the follicular phase. Appetite and PMS symptoms vary. Some symptoms can linger into the first days of bleeding. <References ids={[8, 9, 10]} /></p>
      <ol className={s.sources} data-mm-placement="guide-sources">
        {copy.sources.map(({ title, url }, index) => <li key={url} id={"source-" + (index + 1)}><a href={url}>{title}</a></li>)}
      </ol>
    </GuideSection>
  );
}

export default function Page() {
  return (
    <>
      {schemas.map(schema => <script key={schema["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />)}
      <GuideArticle path={path} title={name} pageClassName={featureClass + " " + s.page} contents={contents} opening={<Opening />}>
        <GuideSection id="day-26" title="Three days of MoodMap Free">
          <p>In DuoSync’s Day 26 example, you send her a sweet voice message. <References ids={[4]} /> MoodMap asks if you owe her an apology for snapping before dinner. Tonight, the guy who needed a sandwich was you.</p>
          <p>Pick a day to see what you’d get that morning, what might be changing and what you could do tonight.</p>
          <DayExamples />
          <p className={s.note}>These examples use a 28-day cycle with five bleeding days and a five-day PMS window. Each day’s guidance is free on that day. Premium lets you read ahead and revisit other days. <Link href="/pro">Compare Free and Premium</Link>.</p>
          <div data-guide-milestone="download">
            <GuideStoreLinks path={path} placement="guide-inline" title="Get today’s guidance for free" subscriptionNote="Full calendar, hormone charts and daily guidance. No trial required." />
          </div>
        </GuideSection>
        <FeatureTable />
        <GuideSection id="reminders" title="What do you want to remember?">
          <p><strong>“Our anniversary is May 12.”</strong> DuoSync has dedicated anniversary and birthday reminders, along with custom dates. Its home screen widget lets you check cycle timing at a glance. <References ids={[5, 6]} /></p>
          <p><strong>“Restock the heat packs on the first day of her period.”</strong> MoodMap Premium can repeat that reminder on the same day of the phase each cycle. Log a late start and the next reminder follows the updated estimate. <References ids={[3]} /></p>
          <p>Just need a reminder on your way home today? Save it with one of your three free MoodMap notes.</p>
        </GuideSection>
        <GuideSection id="choice" title="Which period tracker fits your routine?">
          <p><strong>Choose MoodMap</strong> if you want to see when her period might start, understand what could be changing and plan around it. Even if you only check a few times a month, the full calendar, hormone charts and today’s guidance are free.</p>
          <p><strong>Choose DuoSync</strong> if a home screen widget and dedicated reminders for birthdays and anniversaries matter most to you.</p>
          <p><a href="#download">Get MoodMap free</a> or <Link href={related[0].href}>compare four period tracking apps for men</Link>.</p>
        </GuideSection>
        <GuideFAQ items={copy.faq} />
        <Sources />
        <GuideStoreLinks path={path} title="Get MoodMap free" subscriptionNote="Use the free version for as long as you like. Premium is optional." />
        <GuideRelated items={related} />
        <Guides />
        <SectionViews />
      </GuideArticle>
    </>
  );
}
