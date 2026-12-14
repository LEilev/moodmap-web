import Link from "next/link";
import { ArrowDown, CalendarDays, Calculator, Activity, BookOpen, Radar, Compass, BellRing, Smartphone, Search, MessagesSquare } from "lucide-react";
import GuideArticle, { GuideRelated, GuideSection, GuideStoreLinks, guideStyles as styles } from "../../../components/GuideArticle";
import { PRODUCT, FREE_FEATURES, PREMIUM_FEATURES } from "../../../lib/product";
import { OG_IMAGE_SRC, articleJsonLd, breadcrumbJsonLd, faqJsonLd, mobileApplicationJsonLd } from "../../seo";
import { SLUG, TITLE, SEO_TITLE, DESCRIPTION, READING_TIME, REFERENCES, FAQ, WINDOWS, SELECTION_CRITERIA, COMPARISON } from "./guideData";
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
  { href: "#why-track", label: "Why track her cycle?" },
  { href: "#get-started", label: "Start with one date" },
  { href: "#calendar-guidance", label: "Find her cycle phase" },
  { href: "#choose-tracker", label: "Choosing a tracker" },
  { href: "#daily-guidance", label: "Daily insights" },
  { href: "#examples", label: "Practical examples" },
  { href: "#free-premium", label: "Free and Premium" },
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

function TwoColumnTable({ caption, headings, rows }) {
  return <table className={tracker.table}>
    <caption className={tracker.tableCaption}>{caption}</caption>
    <thead><tr>{headings.map((heading) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
    <tbody>{rows.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody>
  </table>;
}

const flowFeatures = [
  { icon: Activity, title: "Hormones" }, { icon: BookOpen, title: "Daily Brief" },
  { icon: Radar, title: "Risk Radar" }, { icon: Compass, title: "Command Deck" },
  { icon: CalendarDays, title: "Cycle Calendar" }, { icon: BellRing, title: "Notifications" },
];

function SetupFigure() {
  return <figure className={tracker.figure} data-tracker-figure="setup">
    <p className={tracker.kicker}>How MoodMap works</p>
    <h3>One starting date. Daily insights.</h3>
    <div className={tracker.flowNode}><CalendarDays aria-hidden="true" /><strong>Period-start date</strong><span>Cycle length · Menstruation length · PMS window</span></div>
    <ArrowDown className={tracker.flowArrow} aria-hidden="true" />
    <div className={tracker.flowNode}><Calculator aria-hidden="true" /><strong>Estimated cycle position</strong><span>Calculated from the entered cycle information</span></div>
    <ArrowDown className={tracker.flowArrow} aria-hidden="true" />
    <div className={tracker.flowGrid}>{flowFeatures.map(({ icon: Icon, title }) => <div key={title}><Icon aria-hidden="true" /><strong>{title}</strong></div>)}</div>
    <figcaption>Cycle settings provide the timing context for the daily experience. Update the start date when a new period begins.</figcaption>
  </figure>;
}

const manualTasks = [
  { icon: CalendarDays, text: "Track dates" }, { icon: Calculator, text: "Calculate cycle windows" },
  { icon: Search, text: "Research hormones" }, { icon: BookOpen, text: "Read scientific papers" },
  { icon: MessagesSquare, text: "Find relevant advice" },
];

function ConvenienceFigure() {
  return <figure className={tracker.figure} data-tracker-figure="convenience">
    <p className={tracker.kicker}>Leave the research to us</p>
    <div className={tracker.convenienceGrid}>
      <div><h3>Do it yourself</h3><ul className={tracker.manualList}>{manualTasks.map(({ icon: Icon, text }) => <li key={text}><Icon aria-hidden="true" /><span>{text}</span></li>)}</ul></div>
      <div className={tracker.appApproach}><Smartphone aria-hidden="true" /><h3>Open MoodMap.</h3><p>The right knowledge. At the right time.</p></div>
    </div>
    <figcaption><strong>Less research. Less guesswork. More understanding.</strong></figcaption>
  </figure>;
}

const features = [
  { title: "Hormones", description: "Understand the changing biological environment behind the day, including estradiol, progesterone and their interactions with neurotransmitter systems." },
  { title: "Daily Brief", description: "Explore how the current cycle context may relate to emotions, motivation, energy, affection and everyday experiences." },
  { title: "Risk Radar", description: "Recognize possible sources of friction, avoid unnecessary misunderstandings and find practical ways to manage your response." },
  { title: "Cycle Calendar and Cycle Intelligence", description: "Explore estimated cycle timing, hormonal patterns and transitions. Look ahead or discover more about the biology behind the current window." },
  { title: "Notifications", description: "Optional daily insights and timing alerts bring relevant cycle knowledge to your phone as the cycle progresses." },
];
const lanes = [
  { name: "PLAN", description: "Make plans, take initiative and create meaningful experiences." },
  { name: "READ", description: "Understand the situation before reacting to it." },
  { name: "BOND", description: "Explore romance, flirting, affection, sex and intimacy." },
  { name: "SELF", description: "Manage your own confidence, tone, decisions and reactions." },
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
      <GuideArticle path={SLUG} title={TITLE} pageClassName={tracker.page} enhancedContents readingTime={READING_TIME}
        lead="A period tracker for men helps boyfriends and husbands follow their partner’s menstrual cycle from their own phone. It can provide an overview of expected period dates, estimated cycle phases and changes that may be relevant to everyday life and relationships."
        takeaway="MoodMap is a menstrual cycle tracker designed specifically for men. It combines estimated cycle timing with daily hormone explanations, research-informed relationship context and practical guidance for communication, romance, affection and intimacy. Available for iPhone and Android, free to download with an optional Premium subscription."
        contents={contents}>
        <div className={tracker.intro}>
          <p className={tracker.kicker}>Understand her cycle. Discover the biology. Make better decisions.</p>
          <p>MoodMap connects the neuroscience and psychology of the menstrual cycle with the everyday experience of a relationship.</p>
          <p><strong>Don&apos;t just track her cycle. Understand it.</strong></p>
          <GuideStoreLinks path={SLUG} placement="guide-intro" title="The right knowledge. At the right time." subscriptionNote={subscriptionNote} />
        </div>

        <GuideSection id="why-track" title="Why Should Men Track Their Partner’s Menstrual Cycle?">
          <p><strong>Her period lasts a few days. Her cycle continues beyond those days.</strong></p>
          <p>Throughout the menstrual cycle, changing ovarian hormones interact with biological systems involved in physical comfort, sexual motivation, social connection and emotional processing.</p>
          <p>Understanding the cycle can help you think ahead, recognize possible changes and bring more understanding to everyday situations.</p>
          <p>Consider three examples:</p>
          <ul>
            <li><strong>Menstruation:</strong> Cramps, headaches, fatigue and digestive symptoms can make an ordinary day more demanding. <SourceNumbers numbers={[1]} /></li>
            <li><strong>Ovulation:</strong> Research has linked changing estradiol and progesterone concentrations to changes in sexual motivation, including a mid-cycle peak in desire. <SourceNumbers numbers={[2]} /></li>
            <li><strong>Luteal phase:</strong> The desire for social connection may increase, particularly with people a woman feels close to. <SourceNumbers numbers={[3]} /></li>
          </ul>
          <p>The cycle is not just about reproduction. It provides a fascinating perspective on human physiology, psychology and relationships.</p>
          <p><strong>Being attentive is good. Understanding what you are paying attention to is even better.</strong></p>
        </GuideSection>

        <GuideSection id="get-started" title="Can I Track My Girlfriend’s or Wife’s Period on My Phone?">
          <p>Yes. A period tracker designed for partners allows you to follow estimated menstrual cycle timing from your own phone, using the information your girlfriend or wife chooses to share.</p>
          <p>With MoodMap, getting started involves three steps.</p>
          <div className={`${styles.stepGrid} ${tracker.steps}`}>
            <div className={styles.step}><span className={styles.stepNumber}>1</span><h3>Enter her period-start date</h3><p>Enter the first day of her most recent period. The first day of menstrual bleeding is day one of the menstrual cycle. <SourceNumbers numbers={[4]} /></p></div>
            <div className={styles.step}><span className={styles.stepNumber}>2</span><h3>Adjust her usual cycle settings</h3><p>Set her usual cycle length, menstruation length and PMS window.</p></div>
            <div className={styles.step}><span className={styles.stepNumber}>3</span><h3>Open MoodMap</h3><p>MoodMap estimates her current cycle position and presents the corresponding daily biological explanations and relationship guidance. Update the starting date when her next period begins.</p></div>
          </div>
          <p>A 28-day cycle is a useful illustration, but it is not a universal biological schedule.</p>
          <div className={tracker.studyStat}>
            <div><strong>612,613</strong><span>ovulatory cycles analyzed</span></div>
            <div><strong>29.3</strong><span>days on average</span></div>
            <div><strong>≈13%</strong><span>lasted exactly 28 days</span></div>
            <p>Data from app users in Bull et al. (2019), not a universal cycle-length distribution. <SourceNumbers numbers={[5]} /></p>
          </div>
          <p>No complicated calculations. No daily symptom diary required. No separate partner account required.</p>
          <SetupFigure />
          <p><strong>One starting date. Insights throughout the cycle.</strong></p>
        </GuideSection>

        <GuideSection id="calendar-guidance" title="How Do I Know Which Phase of Her Menstrual Cycle She's In?">
          <div className={tracker.answerBlock}>
            <p>You can estimate your partner&apos;s current menstrual cycle phase using the first day of her most recent period and her usual cycle length.</p>
            <p>MoodMap uses this information to estimate her current cycle day, identify the relevant cycle window and provide daily hormone explanations and relationship guidance.</p>
            <p>Adjust her usual cycle length, menstruation length and PMS window to better reflect her cycle.</p>
            <p><strong>MoodMap calculates the estimated timing for you.</strong></p>
          </div>
          <p>To calculate the cycle day manually, count the first day of her period as day one. Seven days later, she is on cycle day eight.</p>
          <CycleDayExample />
          <p>Identifying the actual biological phase is more complicated. Ovulation timing can vary even between cycles of the same length, so calendar information cannot reliably establish the exact day of ovulation. <SourceNumbers numbers={[6]} /></p>
          <p>MoodMap organizes its daily guidance into six practical cycle windows.</p>
          <dl className={tracker.windowGrid}>{WINDOWS.map(({ name, tone, biology }) => <div key={name} data-tone={tone}><dt>{name}</dt><dd>{biology}</dd></div>)}</dl>
          <p>These are practical windows in and around the two main ovarian phases, follicular and luteal. Menstruation begins the follicular phase; ovulation marks the transition, and PMS is a possible symptom window in the late luteal phase. <SourceNumbers numbers={[4]} /></p>
          <p>Explore our <Link href="/learn/menstrual-cycle-phases-for-partners">illustrated guide to menstrual cycle phases for partners</Link>, supported by 31 scientific references.</p>
        </GuideSection>

        <GuideSection id="choose-tracker" title="What Makes a Good Period Tracker for Men?">
          <p>The best period tracker for your relationship depends on what you want it to do.</p>
          <p>Some men primarily want reminders before their partner&apos;s period. Others want to understand the hormonal changes between periods, plan activities together or explore how cycle context relates to romance, communication and intimacy.</p>
          <p>When choosing a menstrual cycle app for men, consider the following:</p>
          <TwoColumnTable caption="Features to consider when choosing a tracker" headings={["Feature", "Why it matters"]} rows={SELECTION_CRITERIA} />
          <p>MoodMap combines these elements in an experience designed around the man&apos;s own understanding and response.</p>
        </GuideSection>

        <GuideSection id="comparison" title="What Makes MoodMap Different From Basic Period Tracking?">
          <p className={tracker.statement}>A calendar tells you when. MoodMap helps you understand why.</p>
          <p>MoodMap goes beyond estimated period dates by connecting cycle timing with research-informed biological explanations and practical relationship guidance.</p>
          <TwoColumnTable caption="Basic date tracking and the MoodMap experience" headings={["Basic calendar tracking", "MoodMap"]} rows={COMPARISON} />
          <p className={tracker.note}>This comparison describes basic calendar tracking rather than the complete capabilities of every other period-tracking app.</p>
          <p>The purpose of MoodMap is to make cycle knowledge accessible, interesting and useful in everyday relationships.</p>
          <p><strong>Tracking is the beginning. Understanding is the advantage.</strong></p>
        </GuideSection>

        <GuideSection id="daily-guidance" title="What Does MoodMap Tell You Each Day?">
          <p>MoodMap organizes its daily experience into several complementary features.</p>
          <dl className={tracker.featureGrid}>{features.map(({ title, description }) => <div key={title}><dt>{title}</dt><dd>{description}</dd></div>)}</dl>
          <h3>Command Deck</h3>
          <p>Four distinct areas turn knowledge into practical guidance.</p>
          <dl className={tracker.laneGrid}>{lanes.map(({ name, description }) => <div key={name} data-lane={name}><dt>{name}</dt><dd>{description}</dd></div>)}</dl>
          <p>For a more detailed explanation of the product, explore <Link href="/learn/why-moodmap">Why MoodMap</Link> and the <Link href="/learn/moodmap-glossary">MoodMap Glossary</Link>.</p>
        </GuideSection>

        <GuideSection id="examples" title="What Could Cycle-Aware Relationship Guidance Look Like?">
          <p>Understanding the biology is one thing. Applying that knowledge is another.</p>
          <p>Here are three illustrative examples of MoodMap&apos;s approach.</p>
          <div className={tracker.exampleGrid}>
            <div data-tone="rose"><h3>Menstruation — Think Ahead</h3><p>Menstrual cramps are associated with prostaglandin activity and can occur alongside nausea, digestive discomfort, headaches and fatigue. <SourceNumbers numbers={[1]} /></p><p><strong>Your next move:</strong> Keep the heating pad nearby. Check whether she needs anything from the store. Take care of dinner if she is having a difficult day.</p></div>
            <div data-tone="amber"><h3>Ovulation — Bring the Spark</h3><p>Sexual motivation can increase around the middle of the cycle, although individual patterns vary. <SourceNumbers numbers={[2]} /></p><p><strong>Your next move:</strong> Bring an idea for a good evening together. Flirt. Give her a genuine compliment. Create an opportunity for mutually wanted intimacy.</p></div>
            <div data-tone="violet"><h3>Luteal — Make Closeness Count</h3><p>Research has identified increased motivation for social connection with close others during the luteal phase. <SourceNumbers numbers={[3]} /></p><p><strong>Your next move:</strong> Put the phone away. Cook something good. Give an ordinary evening the attention it deserves.</p></div>
          </div>
          <p className={tracker.note}>These examples illustrate the relationship applications of cycle knowledge. They are not predictions of an individual&apos;s feelings or verbatim extracts from the app.</p>
          <p>The changing biology provides context. What you do with that context is up to you.</p>
        </GuideSection>

        <GuideSection id="save-time" title="You Could Do All the Research Yourself.">
          <p>You could keep track of cycle dates, calculate the different windows, research estradiol and progesterone, read scientific papers about the female brain and look for practical relationship advice.</p>
          <p><strong>Or you could simply open MoodMap.</strong></p>
          <p>We&apos;ve brought the research, the timing, the biology and the practical guidance together.</p>
          <p className={tracker.statement}>Your time is better spent with her than researching what you could be doing with her.</p>
          <ConvenienceFigure />
          <GuideStoreLinks path={SLUG} placement="guide-inline" title="Less research. Less guesswork. More understanding." subscriptionNote={subscriptionNote} />
        </GuideSection>

        <GuideSection id="free-premium" title="Is There a Free Period Tracker for Men?">
          <p>Yes. MoodMap is free to download on iPhone and Android and includes daily cycle context and free guidance.</p>
          <p>MoodMap Premium offers a more complete experience.</p>
          <div className={tracker.accessGrid}>
            <div><p className={tracker.kicker}>Start free</p><h3>Free</h3><ul>{FREE_FEATURES.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>
            <div><p className={tracker.kicker}>Unlock the fuller read</p><h3>MoodMap Premium</h3><ul>{PREMIUM_FEATURES.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>
          </div>
          <p>An optional subscription allows you to explore more of the biological and practical context behind each day.</p>
          <p><Link href="/pro">Discover MoodMap Premium</Link>.</p>
          <p className={tracker.note}>Your app store displays local subscription prices and terms before purchase.</p>
          <p className={tracker.note}>Available for iPhone and Android in {PRODUCT.languages.map(({ name }) => name).join(", ")}. {PRODUCT.languageNote}</p>
        </GuideSection>

        <GuideSection id="for-partners" title="Can I Help My Boyfriend Understand My Menstrual Cycle?">
          <p>Yes. If you would like your boyfriend or husband to understand your cycle better, you can introduce him to a partner-focused cycle app such as MoodMap.</p>
          <p>You can share the cycle information you are comfortable sharing, and he can use the app independently on his own phone.</p>
          <p>There is no requirement for you to create a linked account or maintain an additional symptom diary.</p>
          <p>It gives you another starting point for conversations about your experiences, preferences and relationship.</p>
        </GuideSection>

        <GuideSection id="privacy" title="Privacy, Cycle Estimates and Individual Differences">
          <p>MoodMap uses information about estimated menstrual cycle timing. It does not require a daily record of a partner&apos;s actual mood or feelings.</p>
          <p>Use cycle information that your partner chooses to share.</p>
          <div id="model-fit" className={tracker.anchor}>
            <p>The natural-cycle model may be unsuitable during pregnancy, postpartum changes, highly irregular cycles or when hormonal contraception suppresses ovulation.</p>
            <p>MoodMap does not measure individual hormone concentrations, confirm ovulation or provide contraception, fertility planning or medical diagnosis.</p>
          </div>
          <p>Learn more about <Link href="/intelligence">Cycle Intelligence and the model&apos;s limitations</Link> and <Link href="/privacy-policy">MoodMap&apos;s Privacy Policy</Link>.</p>
        </GuideSection>

        <GuideSection id="questions" title="Frequently Asked Questions">
          <div className={styles.faq}>{FAQ.map((item) => <details key={item.q}><summary>{item.q}</summary><p><FaqAnswer item={item} /></p></details>)}</div>
        </GuideSection>

        <GuideSection id="scientific-references" title="Scientific References">
          <p>The scientific publications inform the biological explanations. The practical relationship examples represent MoodMap&apos;s editorial applications.</p>
          <ol className={tracker.references}>{REFERENCES.map(({ number, author, title, url }) => <li key={number} id={`ref-${number}`}><span className={tracker.referenceNumber}>{String(number).padStart(2, "0")}</span><div><strong>{author}</strong> <a href={url} target="_blank" rel="noopener noreferrer">{title}</a></div></li>)}</ol>
        </GuideSection>

        <aside className={tracker.finalCallout} aria-labelledby="beyond-period-tracking">
          <p className={tracker.kicker}>MoodMap — Beyond period tracking</p>
          <h2 id="beyond-period-tracking">There&apos;s Always More to Discover About Her.</h2>
          <p>Explore the changing interplay of hormones, neurotransmitters, emotions and behavior throughout the menstrual cycle.</p>
          <p><strong>Understand the biology. Recognize the patterns. Make better decisions.</strong></p>
          <GuideStoreLinks path={SLUG} title="Discover something new about her cycle. Every single day." subscriptionNote={subscriptionNote} />
        </aside>
        <GuideRelated items={[{ href: "/learn/menstrual-cycle-phases-for-partners", label: "Menstrual cycle phases explained for partners" }, { href: "/learn/support-partner-during-pms", label: "Practical support during PMS" }, { href: "/learn/menstrual-cycle-day-by-day-for-partners", label: "The 28-day cycle overview" }, { href: "/learn/why-moodmap", label: "Why MoodMap and how it works" }]} />
      </GuideArticle>
    </>
  );
}
