import Link from "next/link";
import { ArrowRight, BookOpen, CalendarHeart } from "lucide-react";
import { InfoPage, Topic, ui } from "../../components/InfoPage";
import StoreButtons from "../../components/StoreButtons";
import { PRODUCT } from "../../lib/product";
import {
  aboutPageJsonLd, breadcrumbJsonLd, mobileApplicationJsonLd, pageMetadata,
} from "../seo";

const path = "/about";
const title = `About ${PRODUCT.name}`;
const description = "How MoodMap helps men track a partner’s cycle, understand daily hormone changes and remember what helps. See what’s free and how we write our guides.";
export const metadata = pageMetadata({ title, description, path });

const schemas = [
  aboutPageJsonLd(description),
  mobileApplicationJsonLd(path),
  breadcrumbJsonLd([{ name: "Home", href: "/" }, { name: title, href: path }]),
];

export default function AboutPage() {
  return (
    <>
      {schemas.map(schema => (
        <script key={schema["@type"]} type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      ))}
      <InfoPage label="About MoodMap" title={<>She told you once.{" "}<em>You remembered.</em></>}
        intro={<>
          <p className={ui.lead}>Last month she mentioned the heat patches helped. This month there’s a fresh pack in the drawer.</p>
          <p className={ui.lead}>That’s why we built <strong>{PRODUCT.name}</strong>. It helps you understand what might be changing for her, plan ahead and remember what works for the two of you.</p>
          <StoreButtons placement="about-stores" context={path} />
        </>}>
        <div className={ui.columns}>
          <Topic id="how-it-works" icon={CalendarHeart} title="On your phone">
            <p>Start with a date she chooses to share. Enter the day her last period started or the day she expects her next one. She can keep using her own app or skip tracking altogether.</p>
            <p><strong>The calendar, hormone chart and full daily hormone explanation are free.</strong> See her estimated phase, read how it might affect her day and get practical advice with the reasoning behind it.</p>
            <p><Link href="/learn/support-partner-during-pms#pms-examples">Try six PMS situations</Link> from the free PMS window. Each comes with advice and a note you can adapt.</p>
            <p>Those heat patches? Save a note and set a reminder for the day you do the shopping. You can keep up to three calendar notes for free, each with a one-time reminder.</p>
            <Link className={ui.next} href="/learn/period-tracking-for-men#examples">See a day in MoodMap <ArrowRight size={18} aria-hidden="true" /></Link>
          </Topic>
          <div id="maker">
            <Topic id="editorial" icon={BookOpen} title="How we write our guides">
              <p>We start with questions that come up in real life. Why might she want more closeness on a day when she has less energy?</p>
              <p>Our guides explain the science in plain English and link to the studies. Then we bring it home. If she’s too tired for a dinner date but still wants time together, set the table for two in your kitchen.</p>
              <Link className={ui.next} href="/learn/menstrual-cycle-phases-for-partners#scientific-references">Explore the research <ArrowRight size={18} aria-hidden="true" /></Link>
            </Topic>
          </div>
        </div>
        <div className={ui.more}>
          <Link href="/intelligence">How MoodMap estimates her cycle <ArrowRight size={17} aria-hidden="true" /></Link>
          <a href="/llms.txt">Product facts and official links (plain text) <ArrowRight size={18} aria-hidden="true" /></a>
          <Link href="/support">Get help or suggest a correction <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </InfoPage>
    </>
  );
}
