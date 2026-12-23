import { DAILY_EXAMPLES, RISK_ALERT } from "../../lib/notification-examples.mjs";
import { dayOneRead } from "../../lib/move-examples.mjs";
import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import {
  ArrowDown, Bell, BellRing, BookOpen, CalendarDays,
  ChevronDown, CloudMoon, Droplet, Heart, Layers, LockKeyhole, NotebookPen,
  Sparkles, Lightbulb, Sun, Eye, Coffee, Feather,
} from "lucide-react";
import StoreButtons from "../../components/StoreButtons";
import IllustrationMotion, { floatClass } from "../../components/IllustrationMotion";
import ScrollReveal from "../../components/ScrollReveal";
import { PLAN_COMPARISON, PRODUCT, CONTENT_UPDATES } from "../../lib/product";
import { absoluteUrl, breadcrumbJsonLd, mobileApplicationJsonLd, pageMetadata } from "../seo";
import ExampleTabs from "../learn/ExampleTabs";
import { dateNightMoves, dateNightReadings } from "./dateNightExamples";
import PhasePickerControls from "./PhasePickerControls";
import DayOneDisclosure from "./DayOneDisclosure";
import ui from "./Premium.module.css";

const sans = localFont({
  src: "../home-assets/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000", display: "swap",
});
const accent = localFont({
  src: "../home-assets/instrument-serif-latin-400-italic.woff2",
  style: "italic", weight: "400", display: "swap",
});

const path = "/pro";
const title = "MoodMap Premium vs Free";
const description = "See what’s free in MoodMap, from cycle tracking to daily hormone explanations. Compare Premium guidance, notifications, reminders and Science access.";
export const metadata = pageMetadata({ title, description, path });

const app = mobileApplicationJsonLd(path);
const schemas = [
  app,
  {
    "@context": "https://schema.org",
    "@type": "WebPage", "@id": absoluteUrl(path), url: absoluteUrl(path),
    name: title, description, inLanguage: "en", dateModified: CONTENT_UPDATES[path],
    mainEntity: { "@id": app["@id"] },
    isPartOf: { "@id": PRODUCT.siteUrl + "#website" },
  },
  breadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Premium", href: path }]),
];

// Adapted from the English Day 1 cards for a 28/5/5 example. A day's
// selection and the Free grant can vary. Never use this as a daily quota.
const moves = [
  { ...dayOneRead, Icon: Eye, free: true },
  {
    lane: "PLAN", Icon: Coffee,
    title: "Bring the heating pad. Skip the TED Talk.",
    action: "If she likes warmth for cramps, bring her heating pad to the sofa. Find the cord, plug it in and leave the controls within reach.",
    why: "You’ve handled the scavenger hunt. She gets to stay curled up and choose the heat herself.",
  },
  {
    lane: "BOND", Icon: Heart,
    title: "A quiet way to say “I’m glad I’m here.”",
    action: "She lifts the blanket so you can join her. Slide in, put your phone down and give her that smile she knows.",
    why: "She just made room for you. Giving her your full attention answers that little invitation.",
  },
  {
    lane: "SELF", Icon: Feather,
    title: "Take the rush out of your voice.",
    action: "You’re running late. A cramp stops her mid-sentence. Breathe out, loosen your jaw and say, “Take your time. I’ll let them know.”",
    why: "A glance at your watch can say “hurry up” even when your words say the opposite. Sending the message takes care of the delay.",
  },
];

const icons = {
  Hormones: Droplet, "Command Deck": Layers, "Daily Brief": BookOpen, "Risk Assessment": Eye,
  "Other days": CalendarDays, "PMS support": CloudMoon,
  Science: Lightbulb, "Daily notifications": Bell, "Cycle and Risk alerts": BellRing,
  "Calendar notes": NotebookPen,
};

function Warmth() {
  return (
    <svg viewBox="0 0 360 256" fill="none" stroke="currentColor" strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round">
      <g stroke="#ae422c" strokeWidth="3.3">
        <path d="M62 110q1 15 14 16-13 1-14 16-1-15-14-16 13-1 14-16Zm242 45q0 12 11 13-10 1-11 13-1-12-11-13 10-1 11-13Z" />
        <path d="m91 76-10-15m1 27-18-6m200 129 16 8m-11-20 15 1" />
        <path d="M247 57c-18-13-34-28-25-38 8-9 19-3 22 6 3-13 15-19 22-12 12 13-7 32-19 44Z" fill="#d86046" stroke="none" />
      </g>
      <g transform="rotate(-12 180 144)">
        <rect x="161" y="22" width="38" height="29" rx="7" fill="#fff9ec" />
        <path d="M172 25v14m8-14v14m8-14v14" strokeWidth="2.4" />
        <path d="M151 40h58q4 0 3 5l-7 23q41 2 42 42l2 99q0 27-27 27h-84q-27 0-27-27l2-99q1-40 42-42l-7-23q-1-5 3-5Z" fill="#e67e63" />
        <path d="M155 68h50" />
        <path d="M123 110q1-29 31-31m-32 43v6" stroke="#ffd9b9" strokeWidth="5" />
        <path d="M230 87q8 11 8 24l2 94q0 21-20 21h-77" stroke="#ca5742" strokeWidth="6" />
        <path d="M148 119q7-12 16 0m32 0q7-12 16 0m-43 8q11 13 22 0" />
        <path d="M140 130h12m56 0h12" stroke="#c64b38" strokeWidth="7" />
        <path d="M180 209c-19-14-35-30-35-44 0-20 24-26 35-7 12-19 35-13 35 7 0 14-16 30-35 44Z" fill="#fff7e6" />
        <path d="M112 153c7 15 22 22 39 21 15-1 17 10 5 16q-22 10-44-7M248 153c-7 15-22 22-39 21-15-1-17 10-5 16q22 10 44-7" fill="#e67e63" />
      </g>
      <path d="M264 112c-12-18 14-20 2-39m17 34c-9-14 12-20 2-34M85 202c-12-14 13-19 0-35" stroke="#ac432e" strokeWidth="3.2" />
    </svg>
  );
}

// English Daily notifications for an illustrative 28-day cycle with 5 period
// days and 5 PMS days. The example dates are not a prediction for the reader.
const examples = [
  { id: "period", name: "Period", day: 1, Icon: Droplet, ...DAILY_EXAMPLES.period },
  { id: "ovulation", name: "Ovulation", day: 14, Icon: Sun, ...DAILY_EXAMPLES.ovulation },
  { id: "pms", name: "PMS", day: 27, Icon: CloudMoon, ...DAILY_EXAMPLES.pms },
];

function PhasePicker() {
  return (
    <IllustrationMotion className={ui.stage}>
      <PhasePickerControls>
        {examples.map(({ id, name, Icon }) => (
          <Fragment key={id}>
            <input className="sr-only" type="radio" id={"phase-" + id} name="phase"
              value={id} defaultChecked={id === "period"} />
            <label htmlFor={"phase-" + id}><Icon size={17} aria-hidden="true" />{name}</label>
          </Fragment>
        ))}
      </PhasePickerControls>
      <div className={ui.art} aria-hidden="true">
        {examples.map(({ id }) => (
          <div key={id} className={floatClass} data-phase-art={id}>
            {id === "period" ? <Warmth /> : (
              <Image src={`/premium/${id}.webp`} width={960} height={640}
                alt="" loading="eager" unoptimized />
            )}
          </div>
        ))}
      </div>
    </IllustrationMotion>
  );
}

function DayPreview() {
  return (
    <div className={ui.demo}>
      <PhasePicker />
      <fieldset className={ui.notification} data-plan-demo="">
        <legend className="sr-only">Compare Free and Premium notifications</legend>
        <div className={ui.tools}>
          <span className={ui.context}>
            <Bell size={17} aria-hidden="true" />
            <span className={ui.layers}>
              {examples.map(({ id, day, name }) => (
                <span key={id} data-example={id}>Day {day} · {name}</span>
              ))}
            </span>
          </span>
          <div className={ui.switcher}>
            <input className="sr-only" type="radio" id="preview-free" name="preview" value="free" />
            <label htmlFor="preview-free">Free</label>
            <input className="sr-only" type="radio" id="preview-premium" name="preview" value="premium" defaultChecked />
            <label htmlFor="preview-premium"><Sparkles size={15} aria-hidden="true" />Premium</label>
          </div>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div className={ui.layers}>
            {examples.map(({ id, hook, body }) => (
              <div key={id} data-example={id}>
                <p className={ui.hook}>{hook}</p>
                <p>{body}</p>
              </div>
            ))}
          </div>
          <div className={ui.bonus}>
            {examples.map(({ id, premiumAddition }) => (
              <p key={id} className={ui.extra} data-example={id}>
                <Heart size={17} fill="currentColor" aria-hidden="true" />{premiumAddition}
              </p>
            ))}
            <p className={ui.locked}><LockKeyhole size={17} aria-hidden="true" />Premium adds practical advice to this notification.</p>
          </div>
        </div>
      </fieldset>
      <p className={ui.caption}>Example notifications · 28-day cycle</p>
    </div>
  );
}

function MoreText({ label, paragraphs }) {
  return (
    <details className={ui.expand}>
      <summary>{label}<ChevronDown size={19} aria-hidden="true" /></summary>
      {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </details>
  );
}

function DateNight() {
  return (
    <section id="date-night" className={ui.dateNight} aria-labelledby="date-night-heading">
      <p className={ui.eyebrow}><Sparkles size={16} aria-hidden="true" />MoodMap Premium · Date night</p>
      <h2 id="date-night-heading">Table for two <em className={accent.className}>or ten?</em></h2>
      <p className={ui.scene}>You’re booking dinner for tomorrow. Eight friends want to join you.</p>
      <p className={ui.sample}>One PMS day in MoodMap · Example</p>
      <div data-mm-exposure="pro-date-night">
        <ExampleTabs id="date-night-readings" label="Compare Free and Premium readings"
          options={dateNightReadings.map(({ label, free, title, excerpt, emphasis, caption, science }) => ({
            label,
            content: (
              <>
                <div className={ui.pair}>
                  <div>
                    <p className={ui.eyebrow}><Sun size={16} aria-hidden="true" />Free on the day</p>
                    <p className={label === "Risk" ? ui.question : undefined}>{free}</p>
                    {science && <MoreText label="Give me the science" paragraphs={science} />}
                  </div>
                  <div>
                    <p className={ui.eyebrow}><Sparkles size={16} aria-hidden="true" />Premium · {science ? title : "Excerpt"}</p>
                    {science ? (
                      <>
                        <h3>Why can the same noise feel different tonight?</h3>
                        <p>See how changing hormones can affect the brain’s braking system.</p>
                        <MoreText label="Explore the science" paragraphs={[excerpt]} />
                      </>
                    ) : (
                      <>
                        <h3>{title}</h3>
                        <p>{excerpt}{emphasis && <> <strong>{emphasis}</strong></>}</p>
                      </>
                    )}
                  </div>
                </div>
                <p className={ui.caption}>{caption}</p>
              </>
            ),
          }))} />
      </div>
      <div className={ui.readAhead}>
        <div>
          <h3>Read tomorrow’s guidance today.</h3>
          <p>Start free. Upgrade in the app to plan ahead.</p>
        </div>
        <StoreButtons compact placement="pro-date-night" context={path} />
      </div>
      <p className={ui.caption}><a href="#compare">Compare Free and Premium</a></p>
      <h3 className={ui.evening}>Same evening. <em className={accent.className}>More ways to help.</em></h3>
      <p className={ui.explainer}>One complete Move is free each day. Premium opens every Move. Try four from this example day.</p>
      <ExampleTabs id="date-night-moves" label="Try four date night Moves" initial={3}
        options={dateNightMoves.map(({ lane, title, action, why, free }) => ({
          label: lane,
          content: (
            <div className={ui.moveCard}>
              <p className={ui.eyebrow}>{free ? "Today’s free Move in this example" : "Premium"} · {lane}</p>
              <h4>{title}</h4>
              <p>{action}</p>
              <MoreText label="Why it helps" paragraphs={why} />
            </div>
          ),
        }))} />
    </section>
  );
}

function CommandDeck() {
  return (
    <DayOneDisclosure className={ui.dayOne}>
      <summary>
        <Droplet size={20} aria-hidden="true" />
        Four Moves for the first day of her period
        <ChevronDown size={20} aria-hidden="true" />
      </summary>
      <section className={ui.deck} id="moves" aria-labelledby="deck-heading">
        <div>
          <p className={ui.eyebrow}><Layers size={17} aria-hidden="true" /> Command Deck · Day 1</p>
          <h2 id="deck-heading">One day. <em className={accent.className}>Four ways to help.</em></h2>
          <p className={ui.intro}>On the first day of her period, she laughs at your joke. Then a cramp hits. What do you do?</p>
        </div>
        <div className={ui.moves}>
          {moves.map(({ lane, Icon, title, action, why, free }) => (
            <details key={lane} name="day-one-moves" data-lane={lane} open={Boolean(free)}>
              <summary>
                <span className={ui.laneIcon}><Icon size={23} aria-hidden="true" /></span>
                <span><span className={ui.lane}>{lane}<span>{free ? "Free" : "Premium"}</span></span>{title}</span>
                <ChevronDown size={21} aria-hidden="true" />
              </summary>
              <div className={ui.body}>
                <p>{action}</p>
                <p><strong>WHY</strong> {why}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
    </DayOneDisclosure>
  );
}

function Comparison() {
  return (
    <section id="compare" aria-labelledby="comparison-heading" className={ui.compare} data-reveal>
      <h2 id="comparison-heading">Free <em className={accent.className}>or Premium?</em></h2>
      <p className={ui.intro}>Get today’s full hormone explanation and one complete Move for free. Premium lets you read ahead, spot what you might misread and choose from every Move.</p>
      <table aria-labelledby="comparison-heading">
        <thead>
          <tr><th scope="col"><span>What you get</span></th><th scope="col">Free</th><th scope="col"><Sparkles size={19} aria-hidden="true" /> Premium</th></tr>
        </thead>
        <tbody>
          {PLAN_COMPARISON.map(({ name, free, premium }) => {
            const Icon = icons[name];
            const pms = name === "PMS support";
            return (
              <tr key={name} id={pms ? "pms-support" : undefined} data-mm-exposure={pms ? "pro-pms-support" : undefined}>
                <th scope="row"><span>{Icon && <Icon size={19} aria-hidden="true" />}{name}</span></th>
                <td>{free}{pms && (
                  <Link className={ui.tryPms} href="/learn/support-partner-during-pms#pms-examples">Try six free PMS situations</Link>
                )}</td>
                <td>{premium}{pms && (
                  <a className={ui.getPms} href="#start-heading">Get MoodMap <ArrowDown size={16} aria-hidden="true" /></a>
                )}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <aside className={ui.memory} aria-labelledby="song-heading">
        <NotebookPen size={26} aria-hidden="true" />
        <div>
          <h3 id="song-heading">Which song did she ask you to play twice?</h3>
          <p>You brought the date home. Now save the song. Open the “Bring the date home” Move in Today, tap “Remember for next time” and add the title. Your note can come back in the app at the start of the next estimated PMS window.</p>
          <small>Available on selected Moves with Premium in MoodMap 5.2.0.</small>
        </div>
      </aside>
      <div className={ui.more}>
        <details>
          <summary><BellRing size={19} aria-hidden="true" />How do Cycle and Risk alerts work?<ChevronDown size={20} aria-hidden="true" /></summary>
          <div className={ui.body}>
            <p>Cycle alerts can flag the estimated fertile window, ovulation and PMS. Risk alerts highlight a possible pitfall and open that day’s Risk Assessment. You choose which alerts to enable.</p>
            <blockquote><strong>{RISK_ALERT.hook}</strong>{RISK_ALERT.body + "\n" + RISK_ALERT.premiumAddition}</blockquote>
            <p>That Risk alert gives you a way to take a breather and keep the conversation open. “Give me ten minutes. I’ll be back at eight.”</p>
          </div>
        </details>
        <details>
          <summary><Lightbulb size={19} aria-hidden="true" />What can I read in Science for free?<ChevronDown size={20} aria-hidden="true" /></summary>
          <div className={ui.body}>
            <p>Browse all 94 questions, search by topic and follow the original source links. Free includes 18 core answers. When available, the daily pick is also free and may overlap with those 18.</p>
            <p>Premium opens all 94 answers. See what researchers studied, what they found and how it connects to everyday life.</p>
          </div>
        </details>
        <details>
          <summary><NotebookPen size={19} aria-hidden="true" />How do repeating reminders work?<ChevronDown size={20} aria-hidden="true" /></summary>
          <div className={ui.body}>
            <p>Save “Restock the heat packs” on the first day of her period. Free lets you keep up to three calendar notes, each with an optional one-time reminder. Premium can repeat the reminder on the same day of that phase next cycle or every cycle, when that day exists.</p>
          </div>
        </details>
      </div>
    </section>
  );
}

export default function ProPage() {
  return (
    <main className={ui.page + " " + sans.className}>
      {schemas.map(schema => (
        <script key={schema["@type"]} type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      ))}
      <ScrollReveal />
      <div className={ui.container}>
        <section className={ui.hero} aria-labelledby="premium-heading">
          <div className={ui.copy}>
            <p className={ui.eyebrow}><Heart size={17} fill="currentColor" aria-hidden="true" /> MoodMap Premium</p>
            <h1 id="premium-heading">Understand<br /> her cycle. <em className={accent.className}>Know what to do next.</em></h1>
            <p className={ui.lead}>Today’s full hormone explanation is free. With Premium, read tomorrow’s guidance and choose from every Move.</p>
          </div>
          <div className={ui.actions}>
            <StoreButtons placement="pro-hero" context={path} />
            <p className={ui.note}>Free to use · Optional Premium upgrade</p>
            <div className={ui.shortcuts}>
              <a href="#date-night">See a date night example <ArrowDown size={16} aria-hidden="true" /></a>
              <a href="#compare">Compare plans</a>
            </div>
          </div>
          <DayPreview />
        </section>
        <DateNight />
        <CommandDeck />
        <Comparison />
        <section className={ui.close} aria-labelledby="start-heading" data-reveal>
          <Sun size={32} aria-hidden="true" />
          <h2 id="start-heading" tabIndex={-1}>Start free. <em className={accent.className}>Go at your pace.</em></h2>
          <p>Keep using Free for as long as you like. Open Premium in the app to see local prices, billing periods and renewal terms before you subscribe.</p>
          <StoreButtons compact placement="pro-end" context={path} />
          <p className={ui.fine}>Manage or cancel a store subscription where you bought it. <Link href="/support">Get help</Link></p>
        </section>
      </div>
    </main>
  );
}
