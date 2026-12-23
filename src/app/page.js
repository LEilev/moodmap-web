import Link from "next/link";
import Image from "next/image";
import localFont from "next/font/local";
import {
  Activity, ArrowRight, Bell, BookOpen, CalendarDays, CloudMoon, Droplet,
  Heart, Lightbulb, Moon, Pause, Play, Plus, Sparkles, Sprout, Sun,
} from "lucide-react";
import StoreButtons from "../components/StoreButtons";
import { HOME_METADATA, PRODUCT } from "../lib/product";
import { mobileApplicationJsonLd, OG_IMAGE_ALT, OG_IMAGE_SRC } from "./seo";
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

const sans = localFont({
  src: "./home-assets/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000", display: "swap",
});
const accent = localFont({
  src: "./home-assets/instrument-serif-latin-400-italic.woff2",
  style: "italic", weight: "400", display: "swap",
});

const EXAMPLES = [
  { phase: "Period", day: 1, Icon: Droplet, tip: "She’s laughing again. The cramps may still be there. “How’s the pain?”" },
  { phase: "Follicular phase", day: 9, Icon: Sprout, tip: "Energy back? Plan that date you’ve both been talking about." },
  { phase: "Ovulation window", day: 14, Icon: Sun, tip: "She’s flirting? Put the phone down. Hold her gaze a little longer." },
  { phase: "Luteal phase", day: 25, Icon: Moon, tip: "Long day? Handle dinner. And yes, that includes the dishes." },
];

const FREE_BENEFITS = [
  { Icon: CalendarDays, title: "Cycle calendar", text: "See estimated period, PMS and ovulation dates." },
  { Icon: Activity, title: "Hormones", text: "Explore five hormone curves and get today’s full explanation." },
  { Icon: Lightbulb, title: "Your daily Move", text: "Get one practical Move every day and see why it helps." },
  { Icon: Bell, title: "Daily notifications", text: "Get a cycle insight at a time you choose." },
  { Icon: CloudMoon, title: "PMS guidance", text: "Explore six real-life situations for each day of the PMS window." },
  { Icon: BookOpen, title: "Science", text: "Search 94 questions and read 18 core answers." },
];

// Native controls let visitors explore a sample cycle even before hydration.
function CyclePreview() {
  return (
    <figure className={styles.preview} data-home-preview="illustrative" aria-label="Example guidance for a 28-day cycle">
      <fieldset className={styles.orbit}>
        <legend className="sr-only">Choose a phase to see a daily example</legend>
        <span aria-hidden="true" className={`${styles.hint} ${accent.className}`}>
          Pick a phase
          <svg viewBox="0 0 55 44" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M44 3C51 24 35 38 7 35M17 27 6 35l11 7" />
          </svg>
        </span>
        <div className={styles.center}>
          <Image className={styles.portrait} src="/home/little-closer.webp" width={1000} height={1000}
            unoptimized
            alt="Two smiling ovals hugging beneath a small heart" priority />
          <span className={styles.motto}>A little closer</span>
        </div>
        {EXAMPLES.map(({ phase, day, Icon, tip }, index) => (
          <label className={styles.phase} key={day} title={phase}>
            <input type="radio" name="cycle-example" value={day} defaultChecked={!index}
              aria-label={`Day ${day}, ${phase}. ${tip}`} />
            <Icon size={23} strokeWidth={1.85} aria-hidden="true" />
          </label>
        ))}
        <label className={styles.motion}>
          <input type="checkbox" aria-label="Pause ring animation" />
          <Pause aria-hidden="true" size={14} fill="currentColor" />
          <Play aria-hidden="true" size={14} fill="currentColor" />
        </label>
      </fieldset>
      <figcaption className={styles.note}>
        {EXAMPLES.map(({ phase, day, tip }) => (
          <div key={day}>
            <p className={styles.day}>Day {day} · {phase}<span>Example</span></p>
            <p>{tip}</p>
          </div>
        ))}
      </figcaption>
    </figure>
  );
}

function Answer({ question, children, id }) {
  return (
    <details id={id} className={styles.answer}>
      <summary>{question}<Plus size={20} aria-hidden="true" /></summary>
      <div className={styles.answerBody}>{children}</div>
    </details>
  );
}

export default function HomePage() {
  const app = mobileApplicationJsonLd("/");

  return (
    <main className={`${styles.page} ${sans.className}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(app) }} />

      <section className={`${styles.hero} ${styles.container}`} aria-labelledby="home-heading">
        <div className={styles.copy}>
          <p className={styles.eyebrow}><Heart size={17} fill="currentColor" aria-hidden="true" /> Period tracker for men</p>
          <h1 id="home-heading">Her cycle.<br /> <em className={accent.className}>Your next move.</em></h1>
          <p className={styles.lead}>Understand how hormones can affect her mood, energy and desire.</p>
          <StoreButtons />
          <p className={styles.free}>
            <strong>Free cycle tracking and daily hormone insights.</strong>{" "}
            <strong>Get one Move a day and see why it helps.</strong>{" "}
            She doesn’t need the app.
          </p>
        </div>
        <CyclePreview />
      </section>

      <section id="how-it-works" className={`${styles.container} ${styles.setup}`} aria-labelledby="setup-heading">
        <div className={styles.titleRow}>
          <h2 id="setup-heading">How it works</h2>
          <Link href="/learn/period-tracking-for-men#get-started">Full setup guide <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className={styles.walkthrough}>
          <ol className={styles.steps} role="list">
            <li>
              <h3>Set up her cycle</h3>
              <p>Ask if she’d like you to track her cycle. If she does, enter the first day of her last period or the day she expects the next one. Add her usual cycle length if you know it. Log a new period and the calendar adjusts automatically.</p>
            </li>
            <li>
              <h3>Understand today</h3>
              <p>See her estimated cycle day and how hormone changes might affect her. <strong>Get the full hormone breakdown for free, every day.</strong></p>
            </li>
            <li>
              <h3>Get a heads-up</h3>
              <p>Choose when you want to be notified. Get a daily insight or let MoodMap pick the days that matter most. Open the app for practical advice and the reason behind it.</p>
            </li>
          </ol>
          <p className={`${styles.setupNote} ${accent.className}`}>
            <Heart size={18} fill="currentColor" aria-hidden="true" />
            <span>Under a minute to set up. She doesn’t need the app.</span>
          </p>
          <Image className={styles.guide} src="/home/cycle-guide.webp" alt=""
            width={600} height={628} unoptimized />
        </div>
      </section>

      <section id="product" className={styles.more} aria-labelledby="more-heading">
        <div className={styles.container}>
          <h2 id="more-heading">Free, <em className={accent.className}>every day.</em></h2>
          <ul className={styles.benefits} role="list" aria-labelledby="more-heading">
            {FREE_BENEFITS.map(({ Icon, title, text }) => (
              <li key={title}>
                <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className={`${styles.container} ${styles.split}`}>
          <div>
            <div id="final-download">
              <p className={styles.included}><strong>Free for as long as you like.</strong> No account required.</p>
              <StoreButtons compact />
              <Link className={styles.moreLink} href="/learn/support-partner-during-pms#pms-examples">
                Try six PMS situations <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <section className={styles.upgrade} aria-labelledby="upgrade-heading" data-mm-exposure="home-free-premium">
              <span className={styles.eyebrow}><Sparkles size={15} aria-hidden="true" /> MoodMap Premium</span>
              <h2 id="upgrade-heading">Date night <em className={accent.className}>tomorrow?</em></h2>
              <p>A quiet table for two or dinner with friends? Read tomorrow’s guidance before you book.</p>
              <Link className={styles.moreLink} href="/pro#date-night" data-mm-placement="home-free-premium" data-mm-context="/">
                See a date night example <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </section>
          </div>
          <div>
            <Answer question="What do I get each day?" id="command-deck">
              <p>See her estimated cycle day and phase. Open <strong>Hormones</strong> for the full explanation. A short <strong>Daily Brief</strong> gives you one way to approach the day. <strong>Risk</strong> flags something you might misread.</p>
              <p>On Day 1, you might see <strong>“Day One. Better Mood. Worse Pain?”</strong> She’s laughing at your story again, then a cramp hits.</p>
              <p><strong>Your Move?</strong> Pause the story, give her a minute, then pick up where you left off. You get one complete Move each day, including the reason it helps. <Link href="/pro#moves">Explore the Command Deck</Link></p>
            </Answer>
            <Answer question="What’s free?" id="premium">
              <p><strong>Today’s full hormone explanation is free.</strong> You also get a daily Move and its WHY, a Capacity score, the short Daily Brief and one thing to watch for in the Risk Assessment.</p>
              <ul>
                <li>See estimates for her next period, PMS, ovulation and fertile window. Explore typical patterns for <strong>five hormones</strong>.</li>
                <li>Log a new period or adjust cycle length, period length and the PMS window. Explore <strong>six situations</strong> per PMS day.</li>
                <li>Get <strong>daily notifications</strong> at your chosen time, every day or on days MoodMap selects.</li>
                <li>Save <strong>up to three notes</strong>. Add a one-time reminder to an ordinary calendar note.</li>
                <li>Search 94 questions in <strong>Science</strong>, follow the sources and read 18 core answers plus the daily pick when available.</li>
              </ul>
            </Answer>
            <Answer question="What can her cycle tell me?">
              <p>She wants to leave the party early. Is she done flirting, too?</p>
              <p>She may be tired and still want time with you. MoodMap explains how energy and desire can change across <Link href="/learn/menstrual-cycle-phases-for-partners">menstrual cycle phases</Link>. Try “Let’s head home. I’ll make us dessert.” <Link href="/intelligence#model-fit">How the model works</Link></p>
            </Answer>
            <Answer question="Does she need an account?">
              <p>No. Neither of you needs an account. She can keep her own tracker.</p>
              <p>Ask her if she’d like you to follow her cycle. If she does, start with a date she shares. Use it to plan what you’ll do, and let her tell you how she feels.</p>
              <p><Link href="/learn/best-period-tracking-apps-for-men">Compare period trackers for men</Link> to see which apps use a shared calendar.</p>
              <p><Link href="/learn/track-period-without-sharing-an-app">How to track without sharing an app</Link> · <Link href="/privacy-policy">Privacy policy</Link></p>
            </Answer>
            <Answer question="What does Premium add?" id="upgrade">
              <p>Read ahead, open the full Daily Brief and Risk Assessment, and choose from every Move. You can also read the full guidance for past days.</p>
              <p>Premium adds “A closer look” in Hormones, all 94 Science answers, unlimited notes, repeating reminders and optional Cycle and Risk alerts.</p>
              <Link href="/pro#compare" data-mm-placement="home-premium" data-mm-context="/">Compare Free and Premium</Link>
            </Answer>
          </div>
        </div>
      </section>
    </main>
  );
}
