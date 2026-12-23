import Link from "next/link";
import PmsExamples, { PmsMemory } from "../../../components/PmsExamples";
import styles from "../../../components/PmsExamples.module.css";
import { CONTENT_UPDATES, displayDate } from "../../../lib/product";
import { PartnerGuide, guideMetadata } from "../PartnerGuide";
import PmsNotification from "./PmsNotification";

const guide = {
  path: "/learn/support-partner-during-pms",
  title: "How to Support Your Girlfriend During PMS",
  description: "Try six PMS situations. See what to say to your girlfriend, what to do tonight and how to handle a difficult conversation without dismissing her concerns.",
  downloadTitle: "Set her PMS window and plan ahead.",
  sections: [
    {
      id: "what-helps",
      label: "What helps tonight",
      title: <>What can I do for her <em>tonight?</em></>,
      body: (
        <>
          <h3>Take dinner off her list.</h3>
          <p>“I’ve got dinner. I’m making pasta unless you’re craving something else.” Buy the ingredients. Wash the pan. If she has to write your shopping list, she’s still planning dinner.</p>
          <h3>Give her an easy way home.</h3>
          <p>She wants to see her friends but dreads getting stuck until midnight. Offer to drive. Agree on a signal to leave, then grab your coats when she gives it.</p>
          <h3>Make room for quiet company.</h3>
          <p>“Want me beside you or would you like the sofa to yourself?” If she scoots over, take the spot. If she wants half an hour alone, take the dog for the long walk.</p>
        </>
      ),
    },
    {
      id: "what-pms-can-feel-like",
      label: "What she may feel",
      title: <>Why does everything feel <em>so loud?</em></>,
      body: (
        <>
          <p>Some women find noise or bright light harder to tolerate before their period. Premenstrual syndrome (PMS) can also bring headaches, poor sleep and trouble concentrating. <a href="#source-1">[1]</a> Symptoms can vary from month to month. <a href="#source-2">[2]</a></p>
          <p>She asked for the TV to be quieter. Start there. If she starts telling you about her day, put the remote down too.</p>
          <PmsNotification />
        </>
      ),
    },
    {
      id: "what-to-avoid",
      label: "Difficult talks",
      title: <>What do I say <em>when it’s tense?</em></>,
      body: (
        <>
          <h3 id="listen">She wants me to listen.</h3>
          <p>Let her finish. Pick up on the part that mattered.</p>
          <blockquote>“You did the whole presentation and he took the credit? I’d be furious too.”</blockquote>
          <p>Give her time to tell you the rest. Your plan for confronting her manager can wait.</p>
          <h3>She’s upset with me.</h3>
          <p>You said you’d pick her up at six. It’s 6:15 and she’s still outside. Asking if her period is coming won’t get her home.</p>
          <blockquote>“I’m sorry. I forgot. I can be there in fifteen minutes. Would you rather I book you a ride?”</blockquote>
          <p>Get her home. Put the next pickup in your calendar, with a reminder for when you need to leave.</p>
          <details className={styles.details}>
            <summary>What if I already blamed her period?</summary>
            <p>“I brushed you off. I’m sorry. You asked me to do something and I didn’t follow through.”</p>
          </details>
          <details className={styles.details}>
            <summary>When should I bring up something serious?</summary>
            <p>“I want to talk about the rent increase. Would tonight or tomorrow over breakfast be better?” If you pick breakfast, be the one who brings it up.</p>
          </details>
          <details className={styles.details}>
            <summary>How do we take a break and come back to it?</summary>
            <p>“I’m sorry I snapped. Can we take ten minutes after dinner to talk this through? I’ll bring it up.” When the plates are cleared, go first.</p>
          </details>
          <p>On the other side of this conversation? Here’s <Link href="/learn/explain-pms-to-your-boyfriend">how to explain PMS to your boyfriend</Link> and ask for the help you want.</p>
        </>
      ),
    },
    {
      id: "timing",
      label: "Next time",
      title: <>Remember what <em>worked.</em></>,
      body: (
        <>
          <p>If something made her evening easier, ask whether she’d like you to do it again. Save the detail you’ll want to remember.</p>
          <PmsMemory />
          <p>If she’d like you to follow her cycle, <Link href="/learn/period-tracking-for-men#get-started">set up MoodMap on your phone</Link> with a date she shares. In Settings, choose how many days before her period she usually notices symptoms.</p>
          <a href="#pms-examples">Back to the six situations</a>
        </>
      ),
    },
  ],
  faq: [
    {
      q: "What can I text my girlfriend when she has PMS?",
      a: "Try “I’m heading to the store. I’ll grab your usual ginger tea. Anything else?” Swap in something you know she likes. If you’re long-distance, send a voice note she can play when she feels like it.",
    },
    {
      q: "What if she says she’s fine?",
      a: "Enjoy the plans you made together. If she changes her mind later, make it easy to switch gears.",
    },
    {
      q: "How many PMS situations can I see for free?",
      a: "Each day of your selected PMS window has six situations with advice and an explanation. A five-day window gives you 30 situations. Across all ten possible days there are 60. These are separate from your free daily Move.",
    },
    {
      q: "When should she get help for PMS?",
      a: "If symptoms interfere with everyday life, encourage her to talk to a healthcare professional. The NHS suggests keeping a symptom diary for at least two cycles to bring to an appointment. You can offer to help her get there.",
    },
  ],
  sources: [
    { title: "U.S. Office on Women’s Health — Premenstrual syndrome (PMS)", url: "https://womenshealth.gov/menstrual-cycle/premenstrual-syndrome" },
    { title: "NHS — PMS (premenstrual syndrome)", url: "https://www.nhs.uk/conditions/pre-menstrual-syndrome/" },
  ],
  related: [
    { href: "/learn/hormones-attraction-and-intimacy#closeness", label: "When she wants closeness and less sex" },
    { href: "/learn/luteal-phase-relationships", label: "The luteal phase and relationships" },
    { href: "/learn/menstrual-cycle-phases-for-partners", label: "Menstrual cycle phases for partners" },
  ],
};

export const metadata = guideMetadata(guide);

export default function Page() {
  const date = CONTENT_UPDATES[guide.path];
  return (
    <PartnerGuide guide={guide} className={styles.guide} opening={{
      label: "Six PMS situations",
      href: "#pms-examples",
      content: (
        <>
          <header className={styles.lead}>
            <h1>How to support her <em>during PMS</em></h1>
            <p>Start with what she tells you. Take one job off her plate and see it through.</p>
          </header>
          <PmsExamples id="pms-examples" path={guide.path} />
          <p className={styles.byline}>
            <Link href="/about#editorial">MoodMap editorial</Link> · <time dateTime={date}>{displayDate(date)}</time> · 4 min read
          </p>
        </>
      ),
    }} />
  );
}
