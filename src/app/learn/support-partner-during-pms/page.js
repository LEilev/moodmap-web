import Link from "next/link";
import { PartnerGuide, guideMetadata } from "../PartnerGuide";

const guide = {
  path: "/learn/support-partner-during-pms",
  title: "How to Support Your Girlfriend During PMS",
  heading: ["How to support her", "during PMS"],
  label: "Everyday support",
  description: "What to say when your girlfriend has PMS, how to take a job off her plate and how to handle a difficult conversation without dismissing her concerns.",
  lead: "Listen to what’s bothering her, take one job off her plate and follow through. Sometimes the most helpful thing you can do is make the room a little quieter.",
  readingTime: "3 min read",
  action: "See what helps",
  art: "pms",
  example: {
    label: "On the couch",
    title: "“Can we turn that off?”",
    body: "Pause the show. She might want the TV off and your arm around her.",
  },
  sections: [
    {
      id: "what-pms-can-feel-like",
      label: "What she may feel",
      title: "Why can a normal evening feel like too much?",
      body: (
        <>
          <p>The TV is no louder than it was yesterday. Tonight every whistle in the game makes her wince.</p>
          <p>Some women find noise or light harder to tolerate before their period. Poor sleep, headaches and trouble concentrating can also come with premenstrual syndrome (PMS). <a href="#source-1">[1]</a> Symptoms can change from one month to the next. <a href="#source-2">[2]</a></p>
          <p>Turn the sound down first. If she starts telling you about her day, put the remote down too. You’ve just made it easier to hear each other.</p>
        </>
      ),
    },
    {
      id: "what-helps",
      label: "What helps tonight",
      title: "What can I do for her tonight?",
      body: (
        <>
          <h3>Finish the job you offer to do</h3>
          <p>“I’ve got dinner. I’m making pasta unless you’re craving something else.” Pick up the ingredients on your way home and clean the pan afterward. If she still has to write your shopping list, she’s still planning dinner.</p>
          <h3>Give her an easy way home</h3>
          <p>She wants to see her friends but dreads getting stuck at the party until midnight. Offer to drive and agree on a signal to leave. When she gives you the signal, grab your coats. You can say, “We’re heading out. Good to see you guys.” Her cycle stays between you.</p>
          <h3>Make room for quiet company</h3>
          <p>“Want me beside you or would you like the sofa to yourself?” If she scoots over, take the spot. If she’d love half an hour alone, take the dog out for the long walk. Give her the full half hour.</p>
        </>
      ),
    },
    {
      id: "what-to-avoid",
      label: "Difficult talks",
      title: "How do we handle a difficult conversation during PMS?",
      body: (
        <>
          <h3>What if she’s upset with me?</h3>
          <p>She says, “You told me you’d call the landlord on Monday.” You remember saying exactly that. Asking whether her period is coming leaves her with the same broken shower and a second reason to be annoyed.</p>
          <blockquote>“You’re right. I forgot. I’ll call when they open tomorrow and let you know what they say.”</blockquote>
          <p>Set the reminder now. Make the call tomorrow and tell her how it went.</p>
          <h3>Does it need a decision right now?</h3>
          <p>If the plumber needs an answer in ten minutes, decide who can be home to let him in. The bigger question of why she keeps having to remind you deserves a conversation of its own.</p>
          <h3>How do I take a break and come back to it?</h3>
          <p>If either of you starts raising your voice, pause. If you snapped at her, own it before you ask for a break.</p>
          <blockquote>“I’m sorry I snapped. Can we take ten minutes after dinner to talk this through? I’ll bring it up.”</blockquote>
          <p>When the plates are cleared, go first. “You’ve had to ask me three times about the shower. Is that what’s been getting to you?” Give her time to answer.</p>
        </>
      ),
    },
    {
      id: "timing",
      label: "Next time",
      title: "How do I know what will help next time?",
      body: (
        <>
          <p>Ask on an easy day. “When we left early on Saturday, did that help? Would you want to do that again?” One answer about a real evening gives you something specific to remember.</p>
          <p>With the dates she shares, <Link href="/learn/period-tracking-for-men">MoodMap estimates her PMS window</Link>. If a quiet ride home helped last time, offer to drive before anyone starts arranging carpools. <Link href="/pro#phase-pms" data-mm-placement="guide-preview">See a PMS notification in MoodMap →</Link></p>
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
  return <PartnerGuide guide={guide} />;
}
