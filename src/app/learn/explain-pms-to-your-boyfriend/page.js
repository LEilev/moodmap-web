import Link from "next/link";
import { PmsWindowExample } from "../CalendarExamples";
import MessageCard from "../MessageCard";
import { PartnerGuide, guideMetadata } from "../PartnerGuide";

const support = "/learn/support-partner-during-pms";
const messages = [
  { name: "Listen", message: "I’ve had a rough day. Can you sit with me for ten minutes and let me talk it out? I’ll ask if I need ideas.", href: support + "#listen" },
  { name: "Quiet", message: "I’d love to be close to you tonight. Can we turn the TV off and just lie on the couch together for a bit?", href: support + "#what-pms-can-feel-like" },
  { name: "Take over", message: "I’m running on empty. Could you take care of dinner tonight, right down to the dishes? I’d love to have one less thing to think about.", href: support + "#what-helps" },
];
const guide = {
  path: "/learn/explain-pms-to-your-boyfriend",
  title: "How to Explain PMS to Your Boyfriend",
  heading: ["How to explain PMS", "to your boyfriend"],
  label: "A guide for you",
  description: "What to say when he blames your period or misses the hard days before it. Choose a text to send him with a practical guide he can read on his own.",
  lead: "Tell him when it starts for you, what changes and one thing that helps. “The two nights before my period, I barely sleep. Could we keep Thursday evening free?”",
  downloadTitle: "Help him understand the days before your period.",
  action: "Find a text to send him",
  art: "solo",
  readingTime: "3 min read",
  example: {
    label: "The part he might miss",
    title: "“But your period isn’t until Friday.”",
    body: "“Exactly. Tuesday is usually the hard part for me.”",
  },
  sections: [
    {
      id: "message", label: "A text for him", title: "What can I send him right now?",
      body: <>
        <p>Choose what would help tonight. He’ll get your message and a link straight to the part that explains it. You can edit the message in your chat before you send it.</p>
        <MessageCard options={messages} label="What would help?"/>
        <p>Long distance? Try “Could you call me on your walk home? I miss your voice, and I’d love to hear about your day.”</p>
      </>,
    },
    {
      id: "timing", label: "Why it starts early", title: "How do I explain PMS if my period hasn’t started?",
      body: <>
        <p><strong>PMS can start in the weeks before bleeding.</strong> Trouble sleeping, irritability, tiredness and bloating can all be part of it. Symptoms often ease within a few days of your period starting. The timing and symptoms can change between cycles. <a href="#source-1">[1]</a> <a href="#source-2">[2]</a></p>
        <p>Think back to a moment he remembers. “At your sister’s on Sunday I kept losing the thread of the conversation. I’d been awake since four. Next time, could we head home after dinner?”</p>
        <PmsWindowExample />
        <p><Link href="/learn/cycle-app-for-my-boyfriend#reminders">See what he can set up →</Link></p>
        <h3 id="when-to-talk">When should I talk to my partner about PMS?</h3>
        <p>Ask for help as soon as you need it. Save the bigger conversation for a moment when you can both listen, like a walk the next morning. If he wants to understand what happens in the days leading up to your period, send him <Link href="/learn/understanding-her-hormones#mood">this short guide to hormones and mood</Link>.</p>
      </>,
    },
    {
      id: "dismissed", label: "When he blames PMS", title: "He blames every disagreement on my period. What do I say?",
      body: <>
        <p>Bring the conversation back to the thing you wanted him to hear. You can own a sharp tone and still expect an answer.</p>
        <blockquote>“I’m sorry I snapped. I waited outside for half an hour. Can we agree you’ll text if you’re going to be late?”</blockquote>
        <p>If he asks whether you’re still upset once your period arrives, tell him what’s still unresolved. “I feel better today. I still need that text.” If he repeatedly dismisses you, it’s reasonable to stop discussing your dates with him. You deserve to be heard any day of the month.</p>
      </>,
    },
    {
      id: "pain", label: "Period pain", title: "How do I explain how much my cramps hurt?",
      body: <>
        <p>Describe what the pain interrupted. “I sat down halfway through getting dressed. Even standing at the stove is too much today.” He can bring your usual heating pad, handle the dog walk or take you to an appointment.</p>
        <p>Period pain often starts just before or around the start of bleeding. If pain keeps you from everyday activities, talk to a healthcare professional. Seek urgent medical advice if it’s severe or worse than usual and pain relief hasn’t helped. <a href="#source-3">[3]</a></p>
      </>,
    },
    {
      id: "closeness", label: "Space or closeness", title: "What if I want closeness without sex, or time on my own?",
      body: <>
        <p>Say what would feel good. “I’d love a back rub and a kiss goodnight. That’s as far as I want to go tonight.” If it helps, tell him what you still find attractive about him. <Link href="/learn/hormones-attraction-and-intimacy#closeness">He can read about closeness and desire here.</Link></p>
        <p>If you need quiet, give him a time to reconnect that works for you. “I want half an hour alone. I’ll come find you when I’m ready for tea.”</p>
      </>,
    },
  ],
  faq: [
    { q: "How do I explain this without having the same talk every month?", a: "Agree on one thing he can take over next time and let him decide how to remember. If you both want cycle reminders, he can set them up on his own phone in MoodMap." },
    { q: "How do I ask him to listen before he gives advice?", a: "Try “Can I tell you the whole thing first? The best part of coming home is knowing I can talk to you.”" },
    { q: "Do I have to share my period dates with him?", a: "No. The texts and links on this page contain no cycle dates. You can use them on their own, even if neither of you downloads an app." },
    { q: "What if PMS regularly affects my relationship or work?", a: "A healthcare professional can help. The NHS suggests keeping a record of your symptoms for at least two cycles to bring to your appointment. [1]" },
  ],
  sources: [
    { title: "NHS — PMS (premenstrual syndrome)", url: "https://www.nhs.uk/conditions/pre-menstrual-syndrome/" },
    { title: "U.S. Office on Women’s Health — Premenstrual syndrome", url: "https://womenshealth.gov/menstrual-cycle/premenstrual-syndrome" },
    { title: "NHS — Period pain", url: "https://www.nhs.uk/symptoms/period-pain/" },
  ],
  related: [
    { href: "/learn/help-without-asking", label: "Why do I always have to ask him for help?" },
    { href: "/learn/cycle-app-for-my-boyfriend", label: "Can he get reminders on his own phone?" },
    { href: support, label: "His guide to supporting you during PMS" },
  ],
};

export const metadata = guideMetadata(guide);
export default function Page() {
  return <PartnerGuide guide={guide} />;
}
