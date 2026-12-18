import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import {
  ArrowRight, ArrowUpRight, BookOpen, Clock3, Heart, HeartHandshake, Sprout, Smartphone,
} from "lucide-react";
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "../seo";
import { CONTENT_UPDATES, PRODUCT } from "../../lib/product";
import styles from "./Learn.module.css";
import { READING_TIME as CYCLE_GUIDE_READING_TIME } from "./menstrual-cycle-phases-for-partners/guideData";
import { TITLE as TRACKER_GUIDE_TITLE, READING_TIME as TRACKER_GUIDE_READING_TIME } from "./period-tracking-for-men/guideData";

const sans = localFont({
  src: "../home-assets/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000", display: "swap",
});
const accent = localFont({
  src: "../home-assets/instrument-serif-latin-400-italic.woff2",
  style: "italic", weight: "400", display: "swap",
});

const PATH = "/learn";
const TITLE = "Menstrual Cycle Guides for Partners";
const DESCRIPTION = "Explore cycle phases, period tracking for men, PMS support and intimacy. Compare MoodMap, Flo for Partners and Clue Connect.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const FEATURED = [
  {
    href: "/learn/menstrual-cycle-phases-for-partners",
    title: "Menstrual cycle phases",
    description: "Explore six cycle windows and find one way to help in each.",
    minutes: CYCLE_GUIDE_READING_TIME,
    art: "hug",
  },
  {
    href: "/learn/period-tracking-for-men",
    title: TRACKER_GUIDE_TITLE,
    description: "Start with her period date and cycle length. Get one practical tip a day.",
    minutes: TRACKER_GUIDE_READING_TIME,
    art: "chocolate",
  },
];

const COLLECTIONS = [
  {
    id: "everyday-support", title: "Everyday support", Icon: HeartHandshake,
    guides: [
      { href: "/learn/support-partner-during-pms", title: "Supporting her during PMS", description: "What to say and which tasks to take off her plate." },
      { href: "/learn/pms-relationship-timing", title: "Difficult talks during PMS", description: "When to talk, when to pause and how to pick it back up." },
      { href: "/learn/hormones-attraction-and-intimacy", title: "Attraction and intimacy", description: "How desire and closeness can change across the cycle." },
      { href: "/learn/cycle-aware-relationship-timing", title: "Timing in a relationship", description: "How to approach plans, conversations and intimacy." },
    ],
  },
  {
    id: "cycle-basics", title: "Cycle basics", Icon: Sprout,
    guides: [
      { href: "/learn/menstrual-cycle-day-by-day-for-partners", title: "A 28-day cycle at a glance", description: "Follow one example from the first day of her period to the next." },
      { href: "/learn/fertile-window-explained", title: "The fertile window", description: "How ovulation timing varies and what dates alone can tell you." },
      { href: "/learn/luteal-phase-relationships", title: "The luteal phase", description: "How energy and the need for closeness can shift after ovulation." },
    ],
  },
  {
    id: "choosing-an-app", title: "Choosing an app", Icon: Smartphone,
    guides: [
      { href: "/learn/moodmap-vs-flo-for-partners", title: "MoodMap vs Flo for Partners", description: "One phone or a shared calendar? See how each works." },
      { href: "/learn/best-period-tracking-apps-for-men", title: "Best period trackers for men", description: "Compare MoodMap, Flo, Clue and a simple reminder." },
      { href: "/learn/track-period-without-sharing-an-app", title: "Tracking on your own phone", description: "What to agree on and how to keep reminders private." },
    ],
  },
  {
    id: "inside-moodmap", title: "Inside MoodMap", Icon: BookOpen,
    guides: [
      { href: "/learn/why-moodmap", title: "Why MoodMap?", description: "What you get each day beyond a period reminder." },
      { href: "/intelligence", title: "Cycle Intelligence", description: "How MoodMap estimates her cycle and where it can be wrong." },
      { href: "/learn/moodmap-glossary", title: "MoodMap glossary", description: "Look up Daily Brief, Risk Radar, Command Deck and more." },
    ],
  },
];

const guides = [...FEATURED, ...COLLECTIONS.flatMap((collection) => collection.guides)];
const breadcrumb = breadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Guides", href: PATH }]);
const collection = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": absoluteUrl(PATH),
  url: absoluteUrl(PATH),
  name: TITLE,
  description: DESCRIPTION,
  dateModified: CONTENT_UPDATES[PATH],
  inLanguage: "en",
  isPartOf: { "@id": PRODUCT.siteUrl + "#website" },
  publisher: { "@id": PRODUCT.siteUrl + "#organization" },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: guides.length,
    itemListElement: guides.map(({ href, title, description }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: { "@type": "WebPage", url: absoluteUrl(href), name: title, description },
    })),
  },
};

// The tracker guide's chocolate bar, with room for the full wrapper on the card.
function ChocolateBar() {
  return (
    <svg viewBox="0 0 216 216" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <g transform="translate(-42 18) rotate(18 150 89)">
        <rect x="105" y="15" width="90" height="150" rx="6" fill="#844737" />
        {[22, 49].map(y => [112, 139, 166].map(x => (
          <g key={x + "-" + y}>
            <rect x={x} y={y} rx="2" width="22" height="22" fill="#ac6650" stroke="#543027" strokeWidth="2" />
            <path d={`M${x + 5} ${y + 13}v-8h10`} stroke="#dfa27c" strokeWidth="2" />
          </g>
        )))}
        <path d="M100 65l13 9 11-11 16 12 20-10 14 9 24-13v57h-98z" fill="#fff8e5" />
        <path d="M100 80l21 5 20-5 15 7 21-8 22 4v82l-6-3-7 4-7-4-7 4-7-4-8 4-8-4-7 4-7-4-7 4-7-4-7 4-7-4-6 3z" fill="#df755b" />
        <path d="M150 139c-7-5-25-17-25-28 0-13 16-17 25-4 10-13 25-9 25 4 0 11-17 23-25 28z" fill="#fff8e5" />
      </g>
    </svg>
  );
}

function GuideArt({ art }) {
  return (
    <div className={styles.art} aria-hidden="true">
      {art === "hug" ? (
        <Image src="/home/little-closer.webp" alt="" width={1000} height={1000} priority unoptimized />
      ) : <ChocolateBar />}
      <svg className={styles.sparks} viewBox="0 0 220 220" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M34 44q0 12 10 12-10 0-10 12 0-12-10-12 10 0 10-12Z" />
        <path d="M189 161q0 10 8 10-8 0-8 10 0-10-8-10 8 0 8-10Z" />
        <path d="m178 39 4-10m3 16 10-5M34 168l-9 5m16 2-4 9" />
      </svg>
    </div>
  );
}

export default function LearnIndexPage() {
  return (
    <main className={`${styles.page} ${sans.className}`}>
      {[collection, breadcrumb].map((schema) => (
        <script key={schema["@type"]} type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      ))}
      <div className={styles.container}>
        <header className={styles.header}>
          <p className={styles.eyebrow}><Heart size={16} aria-hidden="true" fill="currentColor" /> MoodMap guides</p>
          <h1>The cycle, explained. <em className={accent.className}>For real life.</em></h1>
          <p className={styles.lead}>Practical guides for partners on hormones, PMS and everyday support.</p>
        </header>

        <section aria-labelledby="essentials-heading">
          <h2 id="essentials-heading" className="sr-only">The essentials</h2>
          <div className={styles.featuredGrid}>
            {FEATURED.map(({ href, title, description, minutes, art }) => (
              <Link key={href} href={href} className={styles.featuredCard} data-art={art}>
                <div className={styles.copy}>
                  <span className={styles.time}><Clock3 size={15} aria-hidden="true" />{minutes}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
                <GuideArt art={art} />
                <span className={styles.read}>Read the guide <ArrowRight size={18} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </section>

        <div className={styles.collections}>
          {COLLECTIONS.map(({ id, title, guides: entries, Icon }) => (
            <section key={id} className={styles.collection} aria-labelledby={id}>
              <h2 id={id}><span><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></span>{title}</h2>
              <ul>
                {entries.map(({ href, title: name, description }) => (
                  <li key={href}>
                    <Link href={href} className={styles.row}>
                      <div><h3>{name}</h3><p>{description}</p></div>
                      <ArrowUpRight size={19} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
