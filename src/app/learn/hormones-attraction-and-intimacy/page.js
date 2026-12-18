import Link from "next/link";
import { PartnerGuide, guideMetadata } from "../PartnerGuide";

const guide = {
  path: "/learn/hormones-attraction-and-intimacy",
  title: "How Hormones Affect Attraction and Intimacy",
  heading: ["Hormones, attraction", "and intimacy"],
  label: "Cycle science",
  description: "Does desire change around ovulation? Learn how estrogen and progesterone relate to sex drive, attraction and closeness, and what that can mean for your relationship.",
  lead: "Sexual desire rises a little around midcycle on average. Her own pattern may be different, and she can feel very attracted to you even on a night when all she wants is your arm around her.",
  readingTime: "3 min read",
  action: "Explore the evidence",
  art: "ovulation",
  example: {
    label: "Across the table",
    title: "She’s giving you that look.",
    body: "Put your phone away, hold her gaze and let her see you smile.",
  },
  sections: [
    {
      id: "desire",
      label: "When desire rises",
      title: "Is sex drive higher around ovulation?",
      body: (
        <>
          <p>Sometimes. When 213 university students recorded changes in sexual desire every day for two cycles, the group showed a small rise around midcycle. Some felt more desire around their period instead. Others had no clear pattern at all. <a href="#source-1">[1]</a></p>
          <p>That average hides an important detail for couples. If she tells you she’s especially interested in sex just before her period, you have a better clue about her timing than any chart can give you.</p>
          <h3>Where estrogen and progesterone come in</h3>
          <p>In a natural cycle, estradiol, a form of estrogen, climbs as ovulation approaches. Progesterone rises most sharply afterward, during the <Link href="/learn/luteal-phase-relationships">luteal phase</Link>. <a href="#source-2">[2]</a></p>
          <p>Researchers compared daily saliva samples with diary entries. Women tended to report more desire on days when their own estradiol was higher and less when progesterone was higher. The link between hormone levels and whether the women actually had sex was less clear. <a href="#source-3">[3]</a></p>
        </>
      ),
    },
    {
      id: "attraction",
      label: "Attraction to you",
      title: "Does the cycle change who she finds attractive?",
      body: (
        <>
          <p><strong>How much she wants sex and who she wants are different questions.</strong> In a large diary project, women reported more sexual desire for their own partners around estimated ovulation. <a href="#source-4">[4]</a></p>
          <p>What about the idea that she suddenly prefers a different type of man? In a separate experiment, 257 women rated photos of bodies on four occasions across one cycle. The researchers found little evidence of a consistent shift in which physical traits women preferred. <a href="#source-5">[5]</a></p>
          <p>Think back to the last time she flirted with you. What was happening in the ten minutes before that? Maybe you were both laughing in the kitchen, the kids were asleep and you finally had the place to yourselves. That’s an evening you can help create again.</p>
        </>
      ),
    },
    {
      id: "closeness",
      label: "Closeness after ovulation",
      title: "Can she want more closeness and less sex?",
      body: (
        <>
          <p>Yes. In a 2025 study, women reported a stronger wish to spend time with people close to them during the luteal phase. That included close relationships beyond romance. The researchers measured interest in social connection, so the finding says little about what kind of touch she might want tonight. <a href="#source-6">[6]</a></p>
          <p>Say she asks you to come to bed early. You’re picturing a very good reason to turn off the TV. She’s picturing falling asleep with her head on your chest.</p>
          <blockquote>“Come here. I’ve missed you today.”</blockquote>
          <p>Make room for her. If she settles in and closes her eyes, enjoy it. You might find that ten quiet minutes together were exactly what you needed, too.</p>
        </>
      ),
    },
    {
      id: "date-night",
      label: "Planning a date",
      title: "What can you do with a cycle estimate?",
      body: (
        <>
          <p>Use it as a reminder to make time for each other. Say she keeps playing the song you danced to on your first date. Find out when the band is coming to town and check that you’re both free.</p>
          <blockquote>“They’re playing Friday. Want to give me another shot at that spin?”</blockquote>
          <p>You remembered a detail, made a plan and started flirting before you even bought the tickets. You can do that on any <Link href="/learn/menstrual-cycle-phases-for-partners">day of her cycle</Link>.</p>
        </>
      ),
    },
  ],
  faq: [
    { q: "Does a quieter week mean she’s losing attraction to me?", a: "A quiet week alone tells you very little. If you miss the time you used to spend together, say so. Ask what she misses too." },
    { q: "Can MoodMap tell me when she wants sex?", a: "No. MoodMap estimates cycle timing from dates. It can’t measure her hormones or know what she wants. Ask her." },
    { q: "What if she feels no change around ovulation?", a: "That fits the range of patterns women report. If there’s a particular time or setting she enjoys, plan around that." },
  ],
  sources: [
    { title: "Kiesner et al. (2023). Daily changes in sexual desire across two cycles.", url: "https://pubmed.ncbi.nlm.nih.gov/37037659/" },
    { title: "Anckaert et al. (2021). Hormone measurements across the natural menstrual cycle.", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8042396/" },
    { title: "Roney and Simmons (2013). Daily hormones and sexual motivation.", url: "https://pubmed.ncbi.nlm.nih.gov/23601091/" },
    { title: "Arslan et al. (2021). Sexual desire and behavior in over 26,000 diary entries.", url: "https://pubmed.ncbi.nlm.nih.gov/30148371/" },
    { title: "Stern et al. (2021). Attraction and physical preferences across the cycle.", url: "https://pubmed.ncbi.nlm.nih.gov/33385373/" },
    { title: "Makhanova et al. (2025). Social connection, progesterone and estradiol.", url: "https://pubmed.ncbi.nlm.nih.gov/40022805/" },
  ],
  related: [
    { label: "Menstrual cycle phases for partners", href: "/learn/menstrual-cycle-phases-for-partners" },
    { label: "The luteal phase in relationships", href: "/learn/luteal-phase-relationships" },
    { label: "Supporting her during PMS", href: "/learn/support-partner-during-pms" },
  ],
};

export const metadata = guideMetadata(guide);

export default function Page() {
  return <PartnerGuide guide={guide} />;
}
