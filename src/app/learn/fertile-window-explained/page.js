import Link from "next/link";
import FertileWindow from "./FertileWindow";
import { PartnerGuide, guideMetadata } from "../PartnerGuide";

const guide = {
  path: "/learn/fertile-window-explained",
  title: "The Fertile Window Explained for Partners",
  heading: ["The fertile window", "explained"],
  label: "Cycle science",
  description: "Why the fertile window starts before ovulation, why the dates can change and what the highlights in a cycle calendar actually mean.",
  lead: "Ovulation is the release of an egg. The fertile window includes the days before that happens, because sperm can survive for several days.",
  readingTime: "2 min read",
  downloadTitle: "Explore the dates on your own cycle calendar.",
  action: "Read the calendar",
  art: "choice",
  example: {
    label: "Two calendar labels",
    title: "One event. Several days.",
    body: "If ovulation happens on Friday, the six-day fertile window starts the Sunday before.",
  },
  sections: [
    {
      id: "meaning",
      label: "Why several days?",
      title: "Why can sex before ovulation lead to pregnancy?",
      body: (
        <>
          <p>Say ovulation happens on Friday. Sperm from sex on Wednesday may still be present when the egg is released. That’s why the timing of sex and the timing of ovulation can be days apart. <a href="#source-1">[1]</a></p>
          <p>The American Society for Reproductive Medicine describes a six-day fertile window, covering the five days before ovulation and ovulation day itself. The tricky part is knowing which day that is. <a href="#source-2">[2]</a></p>
        </>
      ),
    },
    {
      id: "ovulation-and-estimates",
      label: "When dates move",
      title: "Why can two calendars show different dates?",
      body: (
        <>
          <p>One app might use her usual cycle length. Another might use the lengths of her last few cycles. Even with regular periods, <Link href="/learn/menstrual-cycle-phases-for-partners#window-ovulation">ovulation can happen earlier or later</Link> than expected. <a href="#source-2">[2]</a></p>
          <p>Say you update her period start date and the estimate moves from Friday to Sunday. The highlighted window shifts two days along with it.</p>
        </>
      ),
    },
    {
      id: "using-moodmap",
      label: "Reading MoodMap",
      title: "Why does MoodMap show seven days?",
      body: (
        <>
          <p>The six-day fertile window ends on ovulation day. MoodMap can only estimate that date, so its calendar highlights one extra day afterward.</p>
          <ul>
            <li><strong>Fertile window, days 9–15.</strong> If the estimate is day 14, count back five days to day 9 and forward one day to day 15.</li>
            <li><strong>Ovulation window, days 13–15.</strong> These three days surround the same estimate. Ovulation itself is a single event.</li>
          </ul>
          <p>Try a 28-day cycle, then switch to 30 days. Watch which dates move.</p>
          <FertileWindow />
          <p>For contraception or fertility planning, ask a healthcare professional which method fits your situation.</p>
          <p id="connection">If you’re wondering whether she might feel more interested in sex around this time, read <Link href="/learn/hormones-attraction-and-intimacy#desire">how desire can change across the cycle</Link>.</p>
        </>
      ),
    },
  ],
  faq: [
    {
      q: "Does a 28-day cycle mean she ovulates on day 14?",
      a: "Day 14 is a common estimate. Ovulation can happen earlier or later, even when her periods are regular.",
    },
    {
      q: "What does a fertile window alert mean?",
      a: "It gives you a heads-up about the estimated fertile window, which starts five days before the estimated day of ovulation.",
    },
  ],
  sources: [
    { title: "NHS. Periods and fertility in the menstrual cycle.", url: "https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/" },
    { title: "American Society for Reproductive Medicine (2022). Optimizing natural fertility.", url: "https://www.asrm.org/practice-guidance/practice-committee-documents/optimizing-natural-fertility-a-committee-opinion-2021/" },
  ],
  related: [
    { href: "/learn/menstrual-cycle-phases-for-partners#cycle-variation", label: "Why cycle timing varies" },
    { href: "/learn/luteal-phase-relationships", label: "What changes after ovulation" },
    { href: "/learn/period-tracking-for-men#update-a-date", label: "How to update a period start date" },
  ],
};

export const metadata = guideMetadata(guide);

export default function Page() {
  return <PartnerGuide guide={guide} />;
}
