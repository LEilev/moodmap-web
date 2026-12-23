import Link from "next/link";
import HormoneChart, { estradiolStudy } from "./HormoneChart";
import { PartnerGuide, guideMetadata } from "../PartnerGuide";

const guide = {
  path: "/learn/understanding-her-hormones",
  title: "Understanding Female Hormones for Men",
  heading: ["Understanding female hormones", "for men"],
  label: "Cycle science",
  description: "How estrogen and progesterone change across her cycle, why PMS affects some women more than others and what you can do when her energy changes.",
  lead: "Changes in estrogen and progesterone can affect her mood, sleep and energy. One useful thing to learn about your partner is which of those changes she notices first.",
  readingTime: "3 min read",
  downloadTitle: "Follow five hormones across her cycle.",
  action: "Start with two hormones",
  art: "pms",
  example: {
    label: "Saturday morning",
    title: "“I still want to go. Just us, though.”",
    body: "She’s up for the hike. She could happily skip four hours of small talk with your entire running club.",
  },
  sections: [
    {
      id: "estrogen-and-progesterone",
      label: "Two hormones",
      title: "What do estrogen and progesterone do?",
      body: (
        <>
          <p><strong>Estrogen helps rebuild the lining of the uterus.</strong> Estradiol, a form of estrogen, rises as an egg matures. It reaches its main peak just before <Link href="/learn/menstrual-cycle-phases-for-partners#window-ovulation">ovulation</Link>, when the ovary releases the egg.</p>
          <p><strong>Progesterone helps prepare that lining for a possible pregnancy.</strong> It rises after ovulation, around the time estradiol makes a second, smaller climb. If pregnancy doesn’t occur, both hormones fall and her period begins. <a href="#source-1">[1]</a></p>
          <p>Follow the same two lines from Day 8 to Day 21. What’s changed?</p>
          <HormoneChart />
        </>
      ),
    },
    {
      id: "mood",
      label: "Mood and energy",
      title: "How does the menstrual cycle affect mood and behavior?",
      body: (
        <>
          <p>In the days before her period, she may feel more irritable, have trouble sleeping or run out of energy earlier than usual. The mix can change from month to month. <a href="#source-2">[2]</a></p>
          <p>Here’s a useful distinction from 241 million app entries by 3.3 million women. <strong>Energy and stress followed different schedules.</strong> On average, energy varied most across the menstrual cycle. Stress varied most across the days of the week. Researchers also compared time of day and season. <a href="#source-3">[3]</a></p>
          <p>To learn her pattern, think about the last time she changed a plan. Was she exhausted, or did she have plenty of energy for a walk with you and very little for a crowd? Those are two different Saturdays.</p>
        </>
      ),
    },
    {
      id: "sensitivity",
      label: "Hormone sensitivity",
      title: "Why does PMS hit some women harder?",
      body: (
        <>
          <p>Some women are especially sensitive to changes in hormone levels. <a href="#source-2">[2]</a> That helps explain why two women with similar cycles can have very different experiences before a period.</p>
          <p>One experiment offers a clue. Twelve women with premenstrual dysphoric disorder (PMDD) felt better after treatment temporarily suppressed their ovarian hormones. When doctors added estradiol and progesterone back, symptoms flared in the first month, then eased as hormone levels stayed steady. <a href="#source-4">[4]</a></p>
          <p>The study focused on a small group with severe symptoms. If symptoms regularly disrupt her work, relationships or daily life, a healthcare professional can help. <a href="#source-2">[2]</a></p>
        </>
      ),
    },
    {
      id: "plans",
      label: "Making plans",
      title: "How can I use this when we make plans?",
      body: (
        <>
          <p>Find out what she still wants to do. If she’s excited about the hike and dreading the group, you’ve already got a date.</p>
          <blockquote>“I’ll tell the guys we’re doing our own thing. Want to take the trail past the bakery?”</blockquote>
          <p>Later, ask what made the difference. Maybe it was the quiet. Maybe it was getting a whole morning with you. Remember that part when you plan the next one.</p>
          <p>Save “Bakery walk, just us” in MoodMap and set a reminder for Friday.</p>
          <p>With a date she shares, <Link href="/learn/period-tracking-for-men">MoodMap estimates her cycle phase</Link>. In version 5.2.0 and later, tap “Give me the science” to read today’s full hormone explanation for free. On select days, Premium unlocks “A closer look” for more detail.</p>
        </>
      ),
    },
  ],
  faq: [
    { q: "Can I track my wife’s hormones on my phone?", a: "MoodMap shows typical hormone patterns. It can’t measure her hormone levels. Start with the first day of her last period or the day she expects her next one. Add her usual cycle length if she shares it." },
    { q: "Should I keep a mood chart for my girlfriend?", a: "If she wants to chart her mood, let her choose what to record and share. For your own reminders, write down what helped. “Take the quiet trail together” gives you a plan you can use." },
    { q: "Why does she feel better when her period starts?", a: "PMS symptoms often ease within the first few days of bleeding. She can feel lighter emotionally while cramps are still making it hard to get comfortable. [5, 6]" },
    { q: "Does ovulation change how attracted she feels to me?", a: "Some women feel more sexual desire for their partner around ovulation. If she’s been flirting with you all morning, flirt back. [7]" },
  ],
  sources: [
    { title: "Endotext — The normal menstrual cycle and the control of ovulation.", url: "https://ncbi.nlm.nih.gov/sites/books/NBK279054/?report=reader" },
    { title: "NHS — PMS (premenstrual syndrome).", url: "https://www.nhs.uk/conditions/pre-menstrual-syndrome/" },
    { title: "Pierson et al. (2021). Patterns in women’s mood, behavior and vital signs, Figure 2.", url: "https://cs.stanford.edu/people/jure/pubs/cycles-nature_humbeh21.pdf#page=3" },
    { title: "Schmidt et al. (2017). Changes in ovarian hormones and symptoms of PMDD.", url: "https://pubmed.ncbi.nlm.nih.gov/28427285/" },
    { title: "U.S. Office on Women’s Health — Premenstrual syndrome.", url: "https://womenshealth.gov/menstrual-cycle/premenstrual-syndrome" },
    { title: "NHS — Period pain.", url: "https://www.nhs.uk/symptoms/period-pain/" },
    { title: "Arslan et al. (2021). Ovulation and sexual desire in over 26,000 diary entries.", url: "https://pubmed.ncbi.nlm.nih.gov/30148371/" },
    estradiolStudy,
  ],
  related: [
    { label: "How to support her during PMS", href: "/learn/support-partner-during-pms" },
    { label: "Hormones, attraction and intimacy", href: "/learn/hormones-attraction-and-intimacy" },
    { label: "The luteal phase in relationships", href: "/learn/luteal-phase-relationships" },
  ],
};

export const metadata = guideMetadata(guide);

export default function Page() {
  return <PartnerGuide guide={guide} />;
}
