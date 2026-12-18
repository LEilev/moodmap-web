import Link from "next/link";
import { PartnerGuide, guideMetadata } from "../PartnerGuide";

const guide = {
  path: "/learn/fertile-window-explained",
  title: "The Fertile Window Explained for Partners",
  heading: ["The fertile window", "explained"],
  label: "Cycle science",
  description: "Why the fertile window starts before ovulation, why the dates can change and what the highlights in a cycle calendar actually mean.",
  lead: "Ovulation is the release of an egg. The fertile window includes the days before that happens, because sperm can survive for several days.",
  readingTime: "2 min read",
  action: "Read the calendar",
  art: "choice",
  example: {
    label: "Two calendar labels",
    title: "One event. Several days.",
    body: "A calendar estimates when the egg might be released. It can’t tell you when it actually happened.",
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
          <p>If a calendar moves its estimate from Friday to Sunday, the highlighted days may move too. All that changed on the screen was the prediction.</p>
        </>
      ),
    },
    {
      id: "using-moodmap",
      label: "Reading MoodMap",
      title: "Why does MoodMap show seven days?",
      body: (
        <>
          <p>MoodMap shows a wider estimate around the predicted date. If the app estimates ovulation on day 14, here’s how to read the two windows.</p>
          <ul>
            <li><strong>Ovulation window, days 13–15.</strong> These three days surround the estimate. Ovulation itself is a single event.</li>
            <li><strong>Fertile window, days 9–15.</strong> The calendar includes the five days before the estimate, the estimated day and one extra day afterward.</li>
          </ul>
          <p>The extra day is part of the <Link href="/intelligence#model-fit">calendar model</Link>. None of the dates can confirm ovulation or rule out pregnancy on an unmarked day.</p>
          <p><strong>Do not use MoodMap for contraception or fertility planning.</strong> For advice on preventing pregnancy or trying to conceive, talk to a healthcare professional.</p>
          <p id="connection">If you’re wondering whether she might feel more interested in sex around this time, read <Link href="/learn/hormones-attraction-and-intimacy#desire">how desire can change across the cycle</Link>.</p>
        </>
      ),
    },
  ],
  faq: [
    {
      q: "Does a 28-day cycle mean she ovulates on day 14?",
      a: "No. Day 14 is a common example. The timing can vary from one cycle to the next, even when her periods are regular.",
    },
    {
      q: "Does a fertile window alert mean she’s ovulating today?",
      a: "No. The alert follows the dates in the app. It can appear days before the estimated time of ovulation.",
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
