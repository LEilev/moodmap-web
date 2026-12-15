import Link from "next/link";
import { ArrowRight } from "lucide-react";
import StoreButtons from "../components/StoreButtons";
import { HOME_METADATA, PRODUCT } from "../lib/product";
import { OG_IMAGE_SRC, OG_IMAGE_ALT, mobileApplicationJsonLd } from "./seo";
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

const LANES = [
  { name: "PLAN", text: "Take initiative with everyday plans." },
  { name: "READ", text: "Put a tense moment in perspective." },
  { name: "BOND", text: "Bring warmth, playfulness and closeness." },
  { name: "SELF", text: "Keep your own response steady." },
];

function TextLink({ href, children, ...props }) {
  return <Link href={href} className={styles.textLink} {...props}>{children}<ArrowRight size={16} aria-hidden="true" /></Link>;
}

// One editorial example, using no real partner data or implied measurements.
// It also serves as the hero visual, so the same daily read appears only once.
function DailyExample() {
  return (
    <figure className={styles.example} data-home-preview="illustrative">
      <div className={styles.exampleSurface}>
        <p className={styles.exampleLabel}><span aria-hidden="true" />ILLUSTRATIVE DAILY READ</p>
        <p className={styles.exampleDay}>Day 2 <span aria-hidden="true">·</span> Menstruation</p>
        <h2>Make a hard<br />day easier.</h2>
        <p className={styles.exampleContext}>Cramps can make an ordinary day more demanding.</p>
        <div className={styles.exampleAction}>
          <p className={styles.exampleLabel}>YOUR MOVE</p>
          <p>Offer to handle dinner. Ask what she feels like eating.</p>
        </div>
      </div>
      <figcaption>Illustrative example, not an app screenshot or a prediction.</figcaption>
    </figure>
  );
}

export default function HomePage() {
  return (
    <main className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(mobileApplicationJsonLd("/")) }} />

      <section className={`${styles.hero} ${styles.container}`} aria-labelledby="home-heading">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Daily cycle guidance for men</p>
          <h1 id="home-heading">Understand<br />her cycle.<br /><em>Show up better.</em></h1>
          <p className={styles.lead}>MoodMap is a period tracker for men that turns estimated cycle timing into daily guidance for support, communication and intimacy.</p>
          <StoreButtons />
          <p className={styles.availability}>Free to download. Optional Premium.</p>
        </div>
        <DailyExample />
        <p className={styles.scope}>Estimated cycle context, not a measurement of her hormones, mood or desire. Her words and boundaries come first.</p>
      </section>

      <section id="how-it-works" className={styles.setup} aria-labelledby="setup-heading">
        <div className={styles.container}>
          <div className={styles.sectionTop}>
            <h2 id="setup-heading">A simple place to start.</h2>
            <TextLink href="/learn/period-tracking-for-men#get-started">Full setup guide</TextLink>
          </div>
          <ol className={styles.steps}>
            <li><span aria-hidden="true">01</span><p>Enter the period date she chooses to share.</p></li>
            <li><span aria-hidden="true">02</span><p>Adjust cycle length, menstruation length and PMS window.</p></li>
            <li><span aria-hidden="true">03</span><p>Open MoodMap for today’s read.</p></li>
          </ol>
        </div>
      </section>

      <section id="product" className={`${styles.product} ${styles.container}`} aria-labelledby="product-heading">
        <div className={styles.sectionTop}>
          <div>
            <p className={styles.eyebrow}>The Command Deck</p>
            <h2 id="product-heading">Go beyond the calendar.</h2>
          </div>
          <TextLink href="/learn/why-moodmap#daily-guidance">Inside MoodMap</TextLink>
        </div>
        <dl className={styles.lanes} id="command-deck">
          {LANES.map(({ name, text }) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
        </dl>
        <p className={styles.credibility}>Informed by cycle science. Hormone patterns are modelled estimates. Relationship guidance is editorial application, not medical advice. <Link href="/learn/menstrual-cycle-phases-for-partners">Read the research</Link> and <Link href="/intelligence#model-fit">model limitations</Link>.</p>
      </section>

      <section id="premium" className={styles.premium} aria-labelledby="premium-heading">
        <div className={`${styles.container} ${styles.premiumLayout}`}>
          <div className={styles.premiumIntro}>
            <h2 id="premium-heading">Start free.<br /><em>Go deeper when you want.</em></h2>
            <TextLink href="/pro" data-mm-placement="home-premium" data-mm-context="/">Free &amp; Premium details</TextLink>
          </div>
          <div>
            <dl className={styles.plans}>
              <div><dt>Free</dt><dd>Daily cycle context and practical guidance.</dd></div>
              <div><dt>Optional Premium</dt><dd>Fuller daily guidance and risk insights, the complete Command Deck, deeper explanations and extra optional alerts.</dd></div>
            </dl>
            <p className={styles.priceNote}>Your app store shows local prices and subscription terms before purchase.</p>
          </div>
        </div>
      </section>

      <section id="final-download" className={`${styles.closing} ${styles.container}`} aria-labelledby="closing-heading">
        <h2 id="closing-heading">A little more understanding.<br /><em>Every day.</em></h2>
        <StoreButtons compact />
        <p className={styles.boundary}>Not for medical, contraceptive or fertility decisions.</p>
      </section>
    </main>
  );
}
