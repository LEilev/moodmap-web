import Link from "next/link";
import Image from "next/image";
import localFont from "next/font/local";
import { ArrowRight, Droplet, Sprout, Sun, Moon, Plus, Heart, Pause, Play } from "lucide-react";
import StoreButtons from "../components/StoreButtons";
import { HOME_METADATA, PRODUCT } from "../lib/product";
import { mobileApplicationJsonLd } from "./seo";
import styles from "./Home.module.css";

const OG_IMAGE_SRC = "/home/little-closer.jpg";
const OG_IMAGE_ALT = "MoodMap, a period tracker for men. Two smiling oval figures hugging inside a cycle of four phases.";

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
  { phase: "Period", day: 1, Icon: Droplet, tip: "Cramps? Get the heating pad ready before she asks." },
  { phase: "Follicular phase", day: 9, Icon: Sprout, tip: "Energy back? Plan that date you’ve both been talking about." },
  { phase: "Ovulation window", day: 14, Icon: Sun, tip: "She’s flirting? Put the phone down. Hold her gaze a little longer." },
  { phase: "Luteal phase", day: 25, Icon: Moon, tip: "Long day? Handle dinner. And yes, that includes the dishes." },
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
      <p>{children}</p>
    </details>
  );
}

export default function HomePage() {
  const app = {
    ...mobileApplicationJsonLd("/"),
    image: new URL(OG_IMAGE_SRC, PRODUCT.siteUrl).href,
  };

  return (
    <main className={`${styles.page} ${sans.className}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(app) }} />

      <section className={`${styles.hero} ${styles.container}`} aria-labelledby="home-heading">
        <div className={styles.copy}>
          <p className={styles.eyebrow}><Heart size={17} fill="currentColor" aria-hidden="true" /> Period tracker for men</p>
          <h1 id="home-heading">Understand<br /> her cycle.<br /> <em className={accent.className}>Show up better.</em></h1>
          <p className={styles.lead}>MoodMap helps you track your partner’s cycle and gives you one practical way to support her each day.</p>
          <StoreButtons />
          <p className={styles.free}>Free to start <span aria-hidden="true">·</span> She doesn’t need the app.</p>
        </div>
        <CyclePreview />
      </section>

      <section id="how-it-works" className={`${styles.container} ${styles.setup}`} aria-labelledby="setup-heading">
        <div className={styles.titleRow}>
          <h2 id="setup-heading">How it works</h2>
          <Link href="/learn/period-tracking-for-men#get-started">Full setup guide <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <ol className={styles.steps}>
          <li><h3>Set up her cycle</h3><p>Enter the first day of her last period. Add her usual cycle length if you know it.</p></li>
          <li><h3>Get your Daily Brief</h3><p>See her estimated phase, what to watch for and one way to support her today.</p></li>
          <li><h3>Choose your alerts</h3><p>Pick a time for your daily notification. Premium adds alerts for her expected PMS and ovulation windows.</p></li>
        </ol>
      </section>

      <section id="product" className={styles.more} aria-labelledby="more-heading">
        <div className={`${styles.container} ${styles.split}`}>
          <div id="final-download">
            <h2 id="more-heading">Try MoodMap <em className={accent.className}>free.</em></h2>
            <StoreButtons compact />
          </div>
          <div>
            <Answer question="What do I get each day?" id="command-deck">
              A brief look at what may be changing in her cycle and a practical suggestion. The <Link href="/learn/why-moodmap#daily-guidance">Command Deck</Link> gives you options for planning a date, reading a moment, getting closer or managing your own reactions.
            </Answer>
            <Answer question="How accurate is it?">
              MoodMap estimates <Link href="/learn/menstrual-cycle-phases-for-partners">menstrual cycle phases</Link> from dates. Irregular cycles or hormonal contraception can make those estimates less useful. The app can’t measure her hormones or tell you how she feels. Her own words come first. <Link href="/intelligence#model-fit">How the model works</Link>
            </Answer>
            <Answer question="Does she need an account?">
              No. MoodMap works on your phone alone. She doesn’t need to connect an account or log symptoms. <Link href="/privacy-policy">Privacy policy</Link>
            </Answer>
            <Answer question="What’s free?" id="premium">
              Daily cycle guidance and a practical tip are free. Optional Premium adds more advice, the full Command Deck and extra alerts. Your app store shows local prices and subscription terms before purchase. <Link href="/pro" data-mm-placement="home-premium" data-mm-context="/">Compare Free and Premium</Link>
            </Answer>
          </div>
        </div>
        <p className={`${styles.container} ${styles.scope}`}>For relationship guidance only. Don’t use MoodMap for medical decisions, contraception or fertility planning.</p>
      </section>
    </main>
  );
}
