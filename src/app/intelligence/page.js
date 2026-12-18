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
          lead={<>Start with <strong>the first day of her last period</strong> and <strong>her usual cycle length.</strong> MoodMap uses those two details to estimate where she is in her cycle today.</>}
          actions={<a href="#how-the-model-works">How the model works <ArrowDown size={17} aria-hidden="true" /></a>}
        >
          <DateExample />
        </GuideOpening>

        <div className={guideStyles.content} data-guide-body="true">
          <GuideSection id="how-the-model-works" title="How does the calendar work?">
            <p><strong>The first day of bleeding is day one.</strong> MoodMap adds her usual cycle length to that date to estimate when the next period may begin. Correcting the start date keeps her usual cycle length intact.</p>
            <p><strong>For ovulation,</strong> MoodMap subtracts 14 from the cycle length. That puts the estimate on day 14 of a 28-day cycle or day 16 of a 30-day cycle. Actual timing can vary even when her periods are regular.</p>
            <p><strong>The PMS window</strong> lets you choose how many days before her expected period you see PMS guidance. Her hormone chart and Capacity score stay the same when you change this setting.</p>
          </GuideSection>

          <GuideSection id="hormones-and-capacity" title="How do I read the chart?">
            <p><strong>Follow one hormone at a time.</strong> The chart shows typical patterns for estradiol, progesterone, testosterone, LH and FSH. Each line uses its own scale. A reading of 50% for estradiol means half its modeled peak for that cycle.</p>
            <p><strong>Capacity</strong> combines modeled hormone changes and expected bleeding days into a score. A lower score is a cue to check in. It can’t tell you how much energy she has left.</p>
            <p>Say she’s exhausted but still wants to see friends. “I’ll drive tonight. We can head home whenever you’re ready.”</p>
            <p><Link href="/learn/menstrual-cycle-phases-for-partners#everyday-examples">Explore the six cycle windows</Link></p>
          </GuideSection>

          <GuideSection id="model-fit" title="When might the estimates be off?">
            <p>{PRODUCT.modelScope}</p>
            <p>MoodMap can help you understand how she might feel. She can tell you how she actually feels. Use the app for everyday support. Don’t rely on it for medical decisions, contraception or fertility planning.</p>
            <p>For more on cycle timing, see the <a href="https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/">NHS guide to the menstrual cycle</a> and <a href="https://pubmed.ncbi.nlm.nih.gov/29749274/">Johnson and colleagues’ study of calendar estimates</a>. MoodMap developed the Capacity score separately. It has no clinical validation.</p>
          </GuideSection>
        </div>
      </article>
    </main>
  );
}
