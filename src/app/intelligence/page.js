import Link from "next/link";
import { ArrowDown, CalendarDays } from "lucide-react";
import { GuideSection, guideStyles } from "../../components/GuideArticle";
import { CONTENT_UPDATES, PRODUCT } from "../../lib/product";
import { absoluteUrl, breadcrumbJsonLd, mobileApplicationJsonLd, pageMetadata } from "../seo";
import GuideOpening, { featureClass } from "../learn/GuideOpening";
import styles from "./Model.module.css";

const path = "/intelligence";
const title = "How MoodMap estimates her cycle";
const description = "See how a period date and cycle length set the calendar, what changes when you correct a date and how to read the hormone chart and Capacity score.";
export const metadata = pageMetadata({ title, description, path });

const app = mobileApplicationJsonLd(path);
const schemas = [
  app,
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": absoluteUrl(path),
    url: absoluteUrl(path),
    name: title,
    description,
    inLanguage: "en",
    dateModified: CONTENT_UPDATES[path],
    about: { "@id": app["@id"] },
    isPartOf: { "@id": PRODUCT.siteUrl + "#website" },
  },
  breadcrumbJsonLd([{ name: "Home", href: "/" }, { name: title, href: path }]),
];

function DateExample() {
  return (
    <figure className={styles.example}>
      <figcaption><CalendarDays size={19} aria-hidden="true" />28-day cycle example</figcaption>
      <table>
        <thead>
          <tr>
            <th scope="col">Period start</th>
            <th scope="col">Next period estimate</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>March 1</td><td>March 29</td></tr>
          <tr><td>March 3</td><td>March 31</td></tr>
        </tbody>
      </table>
      <p>She tells you her period started on March 3. Correct the date and MoodMap moves the next estimate two days later.</p>
      <Link href="/learn/period-tracking-for-men#update-a-date">How to correct a date</Link>
    </figure>
  );
}

export default function ModelPage() {
  return (
    <main className={[guideStyles.page, featureClass].join(" ")}>
      {schemas.map((schema) => (
        <script key={schema["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}
      <article className={guideStyles.article}>
        <GuideOpening
          path={path}
          label="The MoodMap model"
          readingTime="2 min read"
          heading={<>How MoodMap{" "}<em>estimates her cycle</em></>}
          lead={<>Start with <strong>the first day of her last period</strong> or <strong>the day she expects her next one.</strong> MoodMap uses that date and the cycle length setting to estimate where she is today.</>}
          actions={<a href="#how-the-model-works">How the model works <ArrowDown size={17} aria-hidden="true" /></a>}
        >
          <DateExample />
        </GuideOpening>

        <div className={guideStyles.content} data-guide-body="true">
          <GuideSection id="how-the-model-works" title="How does the calendar work?">
            <p><strong>The first day of bleeding is day one.</strong> MoodMap adds her usual cycle length to that date to estimate when the next period may begin. Correcting the start date keeps her usual cycle length intact.</p>
            <p><strong>For ovulation,</strong> MoodMap subtracts 14 from the cycle length. That puts the estimate on day 14 of a 28-day cycle or day 16 of a 30-day cycle. Even with regular periods, <Link href="/learn/fertile-window-explained#ovulation-and-estimates">ovulation timing can vary</Link>.</p>
            <p><strong>The PMS window</strong> lets you choose how many days before her expected period you see PMS guidance. In version 5.2.0, a three-day window uses the last three of ten PMS days, giving you 18 of the 60 situations. <Link href="/learn/support-partner-during-pms#pms-examples">Try six PMS situations</Link>. Her hormone chart and Capacity score stay the same when you change this setting.</p>
          </GuideSection>

          <GuideSection id="hormones-and-capacity" title="How do I read the chart?">
            <p><strong>Follow one hormone at a time.</strong> The chart shows typical patterns for estradiol, progesterone, testosterone, LH and FSH. Each line uses its own scale. A reading of 50% for estradiol means half its modeled peak for that cycle.</p>
            <p><strong>Capacity</strong> is MoodMap’s planning score. It combines modeled hormone changes with expected bleeding days. A lower score is a good cue to make plans easier to enjoy.</p>
            <p>Say she’s keen to see friends but tired after work. Book the table close to home and offer to drive.</p>
            <p><Link href="/learn/menstrual-cycle-phases-for-partners#everyday-examples">Explore the six cycle windows</Link></p>
          </GuideSection>

          <GuideSection id="model-fit" title="How does MoodMap choose today’s advice?">
            <p>{PRODUCT.modelScope}</p>
            <p>{PRODUCT.dailyGuidance}</p>
            <p><strong>Take the days before her period.</strong> If she’s had a rough night and the noise at dinner is getting to her, turn off the TV. It’s easier to hear each other when there’s one less voice in the room.</p>
          </GuideSection>

          <GuideSection id="research" title="Why look at the cycle when mood changes?">
            <p>In a <a href="https://pubmed.ncbi.nlm.nih.gov/33526880/">study of 3.3 million women across 109 countries</a>, researchers compared changes across the day, the week, the seasons and the menstrual cycle. Mood varied most across the menstrual cycle.</p>
            <p>See how that can play out at home in our <Link href="/learn/menstrual-cycle-phases-for-partners#everyday-examples">guide to the six cycle windows</Link>. For the biology behind the calendar, explore the <a href="https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/">NHS guide to the menstrual cycle</a> and <a href="https://pubmed.ncbi.nlm.nih.gov/29749274/">research on ovulation timing</a>.</p>
          </GuideSection>
        </div>
      </article>
    </main>
  );
}
