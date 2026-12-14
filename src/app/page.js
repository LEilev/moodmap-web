import Link from "next/link";
import {
  Activity, ArrowRight, BellRing, BookOpen, CalendarDays, Check, Compass,
  Heart, Layers3, MessageCircle, Radar, Sun,
} from "lucide-react";
import StoreButtons from "../components/StoreButtons";
import { HOME_METADATA, PRODUCT, FREE_FEATURES, PREMIUM_FEATURES } from "../lib/product";
import { OG_IMAGE_SRC, OG_IMAGE_ALT, mobileApplicationJsonLd } from "./seo";
import { REFERENCES as CYCLE_REFERENCES } from "./learn/menstrual-cycle-phases-for-partners/guideData";
import { REFERENCES as TRACKER_REFERENCES } from "./learn/period-tracking-for-men/guideData";
import styles from "./Home.module.css";

export const metadata = {
  title: { absolute: HOME_METADATA.title },
  description: HOME_METADATA.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", url: "/", siteName: PRODUCT.brand,
    title: HOME_METADATA.title, description: HOME_METADATA.description,
    images: [{ url: OG_IMAGE_SRC, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
  },
  twitter: {
    card: "summary_large_image", title: HOME_METADATA.title,
    description: HOME_METADATA.description, images: [{ url: OG_IMAGE_SRC, alt: OG_IMAGE_ALT }],
  },
};

const BENEFITS = [
  { title: "Think ahead.", label: "Everyday support", text: "Recognize possible shifts in energy, sleep and physical comfort. Make the day a little easier.", Icon: Sun },
  { title: "Understand the moment.", label: "Better conversations", text: "Bring more perspective to everyday emotions and difficult conversations.", Icon: MessageCircle },
  { title: "Keep the spark alive.", label: "Romance & intimacy", text: "Discover the biology of desire and affection. Bring more initiative, playfulness and closeness.", Icon: Heart },
];

const FEATURES = [
  { title: "Today’s State", text: "See the estimated cycle day and phase. Start with the day's context before exploring the detail.", Icon: Layers3 },
  { title: "Hormones", text: "Explore estradiol, progesterone and the interplay between hormones and neurotransmitter systems.", Icon: Activity },
  { title: "Daily Brief", text: "Connect the biology with possible changes in energy, motivation, emotions and connection.", Icon: BookOpen },
  { title: "Risk Radar", text: "Recognize possible sources of friction and manage your response before a small moment becomes a bigger one.", Icon: Radar },
  { title: "Cycle Calendar & Intelligence", text: "Look ahead to estimated cycle transitions and explore the modeled hormone patterns behind them.", Icon: CalendarDays },
  { title: "Notifications", text: "Optional daily insights, Cycle alerts and Risk alerts bring relevant context to your phone.", Icon: BellRing },
];

const LANES = [
  { name: "PLAN", title: "Take initiative.", text: "Make plans, create meaningful moments and make everyday life a little easier.", Icon: CalendarDays, tone: "green" },
  { name: "READ", title: "Understand the moment.", text: "HOW TO SURVIVE: read the situation, notice possible misunderstandings and respond with perspective.", Icon: BookOpen, tone: "gold" },
  { name: "BOND", title: "Keep discovering each other.", text: "Explore romance, flirting, affection, sex and intimacy. Build mutually wanted closeness.", Icon: Heart, tone: "rose" },
  { name: "SELF", title: "Own your response.", text: "Manage your confidence, composure, tone and reactions. The part you can control is yours.", Icon: Compass, tone: "blue" },
];

const FAQ = [
  { q: "Does my partner need to download MoodMap?", a: "No. MoodMap is designed for independent use on your phone. Start with cycle information your partner chooses to share; no separate partner account or daily symptom diary is required." },
  { q: "Is MoodMap free?", a: PRODUCT.freeSummary },
  { q: "Does MoodMap work with every cycle?", a: "MoodMap is designed around the natural menstrual cycle. Irregular cycles, pregnancy, postpartum changes and hormonal contraception that suppresses ovulation can make the model a poor fit.", href: "/intelligence#model-fit", link: "Explore the model and its limitations" },
];

function SectionLink({ href, children, dark = false, ...props }) {
  return <Link href={href} className={`${styles.textLink} ${dark ? styles.darkLink : ""}`} {...props}>{children} <ArrowRight size={17} aria-hidden="true" /></Link>;
}

// Editorial product preview. The curve is deliberately schematic (no units or
// measured values), and the example does not represent an individual or a live app screen.
function DailyPreview() {
  return (
    <figure className={styles.preview} data-home-preview="illustrative">
      <div className={styles.previewSurface}>
        <div className={styles.previewTop}>
          <span className={styles.previewBrand}><span aria-hidden="true" /> MOODMAP</span>
          <span className={styles.previewBadge}>Illustrative example</span>
        </div>
        <div className={styles.previewDay}>
          <div><p>EXAMPLE · 28-DAY CYCLE</p><h2>The luteal phase.</h2></div>
          <span className={styles.dayNumber}>Day 21</span>
        </div>
        <div className={styles.chartPanel}>
          <div className={styles.chartHeader}><span>SCHEMATIC HORMONE PATTERNS</span><span>Illustrative</span></div>
          <svg viewBox="0 0 320 82" className={styles.chart} role="img" aria-label="Schematic relative hormone patterns across a cycle: estradiol rises before ovulation and has a smaller luteal rise; progesterone rises after ovulation and falls before the next period." focusable="false">
            {[16, 36, 56, 76].map((y) => <line key={y} x1="2" y1={y} x2="318" y2={y} stroke="#91a7b5" strokeOpacity=".18" />)}
            <rect x="227" y="2" width="15" height="75" rx="5" fill="#e3cca1" opacity=".09" />
            <path d="M2 69 C38 69 66 63 87 49 S123 4 143 10 S157 45 176 49 S213 27 232 33 S266 57 285 65 S306 69 318 69" fill="none" stroke="#e6a8bb" strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d="M2 73 C49 73 105 73 142 71 S167 63 181 42 S217 8 234 13 S269 41 281 61 S308 73 318 73" fill="none" stroke="#a9c8e9" strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <line x1="234" y1="2" x2="234" y2="77" stroke="#e3cca1" strokeDasharray="3 4" strokeOpacity=".9" />
          </svg>
          <div className={styles.chartLegend}><span><i aria-hidden="true" />Estradiol</span><span><i aria-hidden="true" />Progesterone</span><span className={styles.chartNote}>Relative patterns, not lab values</span></div>
        </div>
        <div className={styles.previewCard}>
          <span className={styles.previewLabel}><Activity size={15} aria-hidden="true" /> HORMONES</span>
          <h3>A different biological rhythm.</h3>
          <p>Progesterone is typically elevated in the mid-luteal phase, alongside a secondary rise in estradiol.</p>
        </div>
        <div className={`${styles.previewCard} ${styles.previewBrief}`}>
          <span className={styles.previewLabel}><Heart size={15} aria-hidden="true" /> DAILY BRIEF</span>
          <h3>Make closeness count.</h3>
          <p>Give an ordinary evening a little more attention. Put the phone away and make time for each other.</p>
        </div>
        <div className={styles.previewLanes} aria-label="Command Deck areas">
          {LANES.map(({ name, Icon, tone }) => <span className={styles[tone]} key={name}><Icon size={19} strokeWidth={1.65} aria-hidden="true" />{name}</span>)}
        </div>
      </div>
      <figcaption>Example of MoodMap’s approach. Not an app screenshot or a prediction.</figcaption>
    </figure>
  );
}

export default function HomePage() {
  return (
    <main className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(mobileApplicationJsonLd("/")) }} />

      <section className={`${styles.hero} ${styles.container}`} aria-labelledby="home-heading">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span aria-hidden="true" />A menstrual cycle app for men</p>
          <h1 id="home-heading">Understand<br />her cycle.<br /><em>Show up better.</em></h1>
          <p className={styles.lead}>Discover the changing interplay of hormones, emotions, desire and behavior throughout her menstrual cycle.</p>
          <p className={styles.heroDefinition}>MoodMap is a period tracker for men, combining daily hormone explanations, cycle insights and practical relationship guidance. Built for boyfriends and husbands.</p>
          <StoreButtons />
          <p className={styles.availability}>Free to download. Optional MoodMap Premium subscription.</p>
        </div>
        <DailyPreview />
      </section>

      <section id="product" className={styles.benefitBand} aria-labelledby="product-heading">
        <div className={`${styles.container} ${styles.benefitLayout}`}>
          <div>
            <p className={styles.eyebrow}>Beyond period tracking</p>
            <h2 id="product-heading">A calendar tells you when.<br /><em>Understand why.</em></h2>
          </div>
          <div className={styles.benefits}>
            {BENEFITS.map(({ title, label, text, Icon }) => (
              <article key={label}>
                <div className={styles.benefitLabel}><Icon size={20} strokeWidth={1.6} aria-hidden="true" />{label}</div>
                <h3>{title}</h3><p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className={styles.darkBand}>
        <section id="inside-moodmap" className={`${styles.container} ${styles.section}`} aria-labelledby="inside-heading">
          <div className={styles.sectionIntro}>
            <div><p className={styles.eyebrow}>Inside MoodMap</p><h2 id="inside-heading">Discover something new.<br /><em>Every day.</em></h2></div>
            <p>From the first day of her period to the next, MoodMap brings the timing, biology and practical relationship context together. Open the app for a quick read or go deeper.</p>
          </div>
          <div className={styles.featureGrid}>
            {FEATURES.map(({ title, text, Icon }) => <article key={title} className={styles.feature}><Icon size={23} strokeWidth={1.6} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}
          </div>
          <SectionLink href="/intelligence" dark>Explore Cycle Intelligence</SectionLink>
        </section>
        <section id="command-deck" className={`${styles.container} ${styles.section} ${styles.commandSection}`} aria-labelledby="command-heading">
          <div className={styles.sectionIntro}>
            <div><p className={styles.eyebrow}>The Command Deck</p><h2 id="command-heading">Turn understanding<br /><em>into action.</em></h2></div>
            <p>Four distinct areas bring cycle-aware guidance into everyday decisions. Explore WHY explanations to understand the reasoning behind a suggestion.</p>
          </div>
          <div className={styles.laneGrid}>
            {LANES.map(({ name, title, text, Icon, tone }) => (
              <article className={`${styles.lane} ${styles[tone]}`} key={name}>
                <div className={styles.laneLabel}><Icon size={24} strokeWidth={1.6} aria-hidden="true" /><span>{name}</span></div><h3>{title}</h3><p>{text}</p>
              </article>
            ))}
          </div>
          <SectionLink href="/learn/why-moodmap" dark>Why MoodMap works differently</SectionLink>
        </section>
      </div>

      <section id="science" className={`${styles.container} ${styles.section}`} aria-labelledby="science-heading">
        <div className={styles.sectionIntro}>
          <div><p className={styles.eyebrow}>The science behind MoodMap</p><h2 id="science-heading">There&apos;s biology<br /><em>behind the rhythm.</em></h2></div>
          <p>How do ovarian hormones interact with the brain? Why can desire, appetite, sleep and the motivation for closeness change across the cycle? Explore the research behind these questions in our public guides.</p>
        </div>
        <div className={styles.guideGrid}>
          <article className={styles.guideCard}>
            <div className={styles.guideKicker}><span>01 · UNDERSTAND THE BIOLOGY</span><span>{CYCLE_REFERENCES.length} references</span></div>
            <h3><Link href="/learn/menstrual-cycle-phases-for-partners">Menstrual cycle phases for partners</Link></h3>
            <p>Two main ovarian phases, six practical cycle windows, illustrated hormone patterns and research-informed relationship context.</p>
            <SectionLink href="/learn/menstrual-cycle-phases-for-partners">Explore the science</SectionLink>
          </article>
          <article className={styles.guideCard}>
            <div className={styles.guideKicker}><span>02 · PUT IT INTO PRACTICE</span><span>{TRACKER_REFERENCES.length} references</span></div>
            <h3><Link href="/learn/period-tracking-for-men">Period Tracker for Men</Link></h3>
            <p>Learn how to estimate her cycle day, choose a partner-focused tracker and connect biology with practical relationship guidance.</p>
            <SectionLink href="/learn/period-tracking-for-men">Read the guide</SectionLink>
          </article>
        </div>
        <div className={styles.scienceFoot}><p>Scientific references support the biological context. Relationship suggestions are MoodMap’s editorial applications.</p><SectionLink href="/learn">All MoodMap guides</SectionLink></div>
      </section>

      <section id="how-it-works" className={styles.setupBand} aria-labelledby="start-heading">
        <div className={`${styles.container} ${styles.section}`}>
          <div className={styles.sectionIntro}>
            <div><p className={styles.eyebrow}>How it works</p><h2 id="start-heading">One date.<br /><em>Insights throughout the cycle.</em></h2></div>
            <p>No complicated calculations. No daily symptom diary. No separate partner account. A little more understanding, every day.</p>
          </div>
          <ol className={styles.steps}>
            <li><span>01</span><h3>Enter her period date.</h3><p>Start with the first day of her most recent period, using information she chooses to share.</p></li>
            <li><span>02</span><h3>Adjust her cycle.</h3><p>Set her usual cycle length, menstruation length and PMS window.</p></li>
            <li><span>03</span><h3>Open MoodMap.</h3><p>Get her estimated cycle context and daily guidance. Update the starting date when a new period begins.</p></li>
          </ol>
          <SectionLink href="/learn/period-tracking-for-men#get-started">See the full setup guide</SectionLink>
        </div>
      </section>

      <section id="premium" className={`${styles.container} ${styles.section}`} aria-labelledby="premium-heading">
        <div className={styles.sectionIntro}>
          <div><p className={styles.eyebrow}>Free & Premium</p><h2 id="premium-heading">Start free.<br /><em>Discover more.</em></h2></div>
          <p>{PRODUCT.freeSummary} Explore the full experience whenever you want more depth.</p>
        </div>
        <div className={styles.planGrid}>
          <article className={styles.plan}><p className={styles.planLabel}>START HERE</p><h3>Free</h3><ul>{FREE_FEATURES.map((feature) => <li key={feature}><Check size={18} aria-hidden="true" />{feature}</li>)}</ul></article>
          <article className={`${styles.plan} ${styles.premiumPlan}`}><p className={styles.planLabel}>GO DEEPER</p><h3>MoodMap Premium</h3><ul>{PREMIUM_FEATURES.map((feature) => <li key={feature}><Check size={18} aria-hidden="true" />{feature}</li>)}</ul><SectionLink href="/pro" data-mm-placement="home-premium" data-mm-context="/">Explore Premium</SectionLink></article>
        </div>
        <p className={styles.priceNote}>Optional subscription. Your app store displays local prices and subscription terms before purchase.</p>
      </section>

      <section id="questions" className={styles.questionsBand} aria-labelledby="questions-heading">
        <div className={`${styles.container} ${styles.questions}`}>
          <div><p className={styles.eyebrow}>Good to know</p><h2 id="questions-heading">A few answers.</h2></div>
          <div className={styles.faq}>
            {FAQ.map(({ q, a, href, link }) => <details key={q}><summary>{q}<span aria-hidden="true" className={styles.faqMark} /></summary><p>{a}</p>{href && <SectionLink href={href}>{link}</SectionLink>}</details>)}
          </div>
        </div>
      </section>

      <section id="final-download" className={styles.closing} aria-labelledby="closing-heading">
        <div className={styles.container}>
          <p className={styles.eyebrow}>MoodMap · Beyond period tracking</p>
          <h2 id="closing-heading">Less research. Less guesswork.<br /><em>More understanding.</em></h2>
          <p>Your time is better spent with her than researching what you could be doing with her.</p>
          <StoreButtons compact />
          <p className={styles.availability}>Free to download for iPhone and Android. Optional MoodMap Premium.</p>
          <SectionLink href="/pro" dark data-mm-placement="home-end" data-mm-context="/">Explore Premium</SectionLink>
          <p className={styles.boundary}>Cycle-based context, not a measurement of her hormones, mood or desire. Not medical, contraceptive or fertility guidance. <Link href="/intelligence#model-fit">About the model</Link> · <Link href="/privacy-policy">Privacy Policy</Link></p>
        </div>
      </section>
    </main>
  );
}
