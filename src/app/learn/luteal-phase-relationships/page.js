import Link from "next/link";
import { lutealRead } from "../../../lib/move-examples.mjs";
import GuideMove from "../GuideMove";
import { PartnerGuide, guideMetadata } from "../PartnerGuide";

const guide = {
  path: "/learn/luteal-phase-relationships",
  title: "The Luteal Phase in Relationships",
  heading: ["The luteal phase", "in relationships"],
  label: "Everyday support",
  description: "What changes after ovulation, how the luteal phase differs from PMS and why she may want your company even when she’s too tired to go out.",
  lead: "She can be too tired for a night out and still wish she’d had more time with you. The weeks between ovulation and her next period can feel very different from one day to the next.",
  readingTime: "2 min read",
  downloadTitle: "See what changes after ovulation.",
  action: "See what changes",
  art: "pms",
  example: {
    label: "Friday night",
    title: "“I wish we could skip the party.”",
    body: "“Me too. How about a walk, just us? I know where we can get ice cream.”",
  },
  sections: [
    {
      id: "context",
      label: "After ovulation",
      title: "Is the whole luteal phase PMS?",
      body: (
        <>
          <p>No. The <Link href="/learn/menstrual-cycle-phases-for-partners#window-luteal">luteal phase</Link> is the part of the cycle after ovulation. PMS describes symptoms some women experience before their period. She can go through the whole phase without them. <a href="#source-1">[1]</a> <a href="#source-2">[2]</a></p>
          <ul>
            <li><strong>Early on,</strong> progesterone rises after the egg is released.</li>
            <li><strong>About a week after ovulation,</strong> progesterone typically reaches its peak. <a href="#source-1">[1]</a></li>
            <li><strong>As her next period approaches,</strong> progesterone falls if there’s no pregnancy. She may notice changes in sleep, energy or comfort. <a href="#source-1">[1]</a> <a href="#source-2">[2]</a></li>
          </ul>
        </>
      ),
    },
    {
      id: "notice",
      label: "Energy and closeness",
      title: "Why might she want company when she’s tired?",
      body: (
        <>
          <p>Think about the difference between seeing one person you love and making small talk with twenty. One can sound wonderful on the same evening the other sounds exhausting.</p>
          <p>In a 2025 study, women reported a stronger desire for company during the luteal phase, especially with people close to them. <a href="#source-3">[3]</a> In a relationship, <Link href="/learn/hormones-attraction-and-intimacy#closeness">feeling close</Link> can be as simple as sitting together on the porch after dinner.</p>
          <p>What if you made it to the party? She’s reaching for her coat with one hand. She’s holding yours with the other.</p>
          <GuideMove move={lutealRead} when="Luteal phase" href="/pro#moves" linkText="Try the Command Deck" />
          <p>“What sounds good when we get home?” If she says she wants an hour to herself, give her the hour.</p>
        </>
      ),
    },
    {
      id: "practical-moves",
      label: "Making plans",
      title: "What if we keep missing each other?",
      body: (
        <>
          <p>You finally sit down together at 10:30. She’s half asleep and you’re just getting started. If this keeps happening, move the time you spend together earlier.</p>
          <blockquote>“I miss our walks. Want to sneak out for twenty minutes before dinner? I’ll cook when we get back.”</blockquote>
          <p>If she says yes, leave the phones in your pockets. If you end up talking about the neighbor’s ridiculous new fence for the entire walk, that still counts.</p>
        </>
      ),
    },
  ],
  faq: [
    {
      q: "How can I use MoodMap to plan a date during the luteal phase?",
      a: "Use MoodMap’s calendar to plan ahead. If she’s mentioned feeling worn out by the end of the day, book an early table at her favorite place. You get the evening together and she can still be in bed by ten.",
    },
    {
      q: "What if she wants to talk about something serious before her period?",
      a: "Listen to what she’s asking for. If a decision can wait and you’re both tired, agree on a time to pick it up again and follow through.",
    },
  ],
  sources: [
    { title: "Cleveland Clinic. How progesterone changes during the menstrual cycle.", url: "https://my.clevelandclinic.org/health/diseases/24613-low-progesterone" },
    { title: "U.S. Office on Women’s Health. Premenstrual syndrome (PMS).", url: "https://womenshealth.gov/menstrual-cycle/premenstrual-syndrome" },
    { title: "Makhanova et al. (2025). Social connection, progesterone and estradiol.", url: "https://pubmed.ncbi.nlm.nih.gov/40022805/" },
  ],
  related: [
    { href: "/learn/support-partner-during-pms#what-to-avoid", label: "Difficult conversations during PMS" },
    { href: "/learn/hormones-attraction-and-intimacy", label: "Hormones, attraction and intimacy" },
    { href: "/intelligence#hormones-and-capacity", label: "How to read the hormone chart and Capacity score" },
  ],
};

export const metadata = guideMetadata(guide);

export default function Page() {
  return <PartnerGuide guide={guide} />;
}
