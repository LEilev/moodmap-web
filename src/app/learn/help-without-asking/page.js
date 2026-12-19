import Link from "next/link";
import { RepeatExample } from "../CalendarExamples";
import MessageCard from "../MessageCard";
import { PartnerGuide, guideMetadata } from "../PartnerGuide";

const guide = {
  path: "/learn/help-without-asking",
  title: "Why Do I Always Have to Ask Him for Help?",
  heading: ["Why do I always have to", "ask him for help?"],
  label: "Sharing the mental load",
  description: "When he says “just tell me what to do,” try this conversation about sharing the mental load. Includes a text to send him and a plan for period days.",
  lead: "He may be doing half the chores while you’re still keeping track of all of them. Start with one job he can take over, including remembering when it needs doing.",
  readingTime: "3 min read",
  action: "What makes asking so tiring?",
  downloadTitle: "He can set this up on his phone.",
  art: "choice",
  example: {
    label: "A text worth getting",
    title: "“I called the vet.”",
    body: "“We’re booked for Thursday. I’ve moved my meeting so I can take him.”",
  },
  sections: [
    {
      id: "mental-load",
      label: "The mental load",
      title: "Why does “just tell me what to do” feel like more work?",
      body: (
        <>
          <p>He’s at the store and happy to pick up anything. All he needs is a list. You’re on the couch with cramps, trying to picture the inside of the fridge.</p>
          <p>That trip through the fridge in your head is part of the <strong>mental load</strong>. Someone has to spot what’s running low, work out what to buy, choose between options and remember to check that it got done. Sociologist Allison Daminger described these four parts of household planning after interviewing 35 couples. <a href="#source-1">[1]</a></p>
          <p>In a survey of 322 mothers of young children, those who reported doing a larger share of the planning also reported more stress. <a href="#source-2">[2]</a> It’s worth asking who gets to stop thinking about dinner once the other person says, “I’ve got it.”</p>
        </>
      ),
    },
    {
      id: "what-to-say",
      label: "A text to send him",
      title: "How do I ask him to take more initiative?",
      body: (
        <>
          <p>Pick one evening you can both picture. Tell him which part you’d love to be able to forget about.</p>
          <MessageCard
            message="Can you take dinner on Tuesdays? I’d love to finish work knowing you’ve got the groceries, dinner and cleanup covered. Even eggs on toast would make me happy."
            href="/learn/support-partner-during-pms#what-helps"
          />
          <p>Agree on the essentials together, like how much to spend and when you’ll both be home. He can choose what to cook, check the fridge and set his own reminder. Try it for two Tuesdays. By the second one, did you get to close your laptop and go for a walk?</p>
        </>
      ),
    },
    {
      id: "on-my-period",
      label: "On my period",
      title: "How can he help on my period without me asking every month?",
      body: (
        <>
          <p>Keep the Tuesday plan every week. Then agree on one extra thing that would make a rough period day easier.</p>
          <blockquote>“When I text you ‘cramps,’ could you take the dog out after dinner? I’d love to have a bath and go straight to bed.”</blockquote>
          <p>If you’d rather keep your dates private and skip the text, agree on a cue. When you reach for the heating pad, he grabs the leash.</p>
          <p>Maybe the job you want him to take over is dinner on the first day of your period, whatever day of the week that falls on. If you’d like to share dates, he can put the job on his own calendar. He picks the time and writes the reminder. You get to forget about dinner.</p>
          <RepeatExample />
          <p><Link href="/learn/cycle-app-for-my-boyfriend#reminders">See how he can set his own reminders →</Link></p>
        </>
      ),
    },
    {
      id: "follow-through",
      label: "If he forgets",
      title: "What if he agrees and then forgets again?",
      body: (
        <>
          <p>It hurts to look forward to a night off and end up sorting out dinner again. It’s fair to ask him to work out a backup for tonight.</p>
          <blockquote>“I know work ran late. I was counting on you for dinner. What can you put together when you get in?”</blockquote>
          <p>Later, ask what he’ll change before next Tuesday. If he keeps leaving you to pick up the pieces, you’ve already explained the job. The next conversation is about whether you can count on an agreement. You can ask him to take on a different responsibility of equal effort or suggest talking it through with a couples counselor.</p>
        </>
      ),
    },
  ],
  faq: [
    {
      q: "Am I expecting him to read my mind?",
      a: "It’s reasonable to explain your preferences once and expect him to remember an agreement. He can still ask what you’d like when something changes.",
    },
    {
      q: "What if we have different standards?",
      a: "Agree on what counts as finished. For dinner, you might both want the leftovers put away and the pan clean before bed. Whether he washes up as he cooks or after you eat can be up to him.",
    },
    {
      q: "What if he says I’m only upset because of PMS?",
      a: "Bring it back to what happened. “I was counting on you for dinner and I ended up doing it. I’d like us to settle who handles next Tuesday.” You deserve an answer on any day of your cycle.",
    },
  ],
  sources: [
    { title: "Daminger — The Cognitive Dimension of Household Labor", url: "https://journals.sagepub.com/doi/10.1177/0003122419859007" },
    { title: "Aviv et al. — Cognitive household labor and maternal wellbeing", url: "https://link.springer.com/article/10.1007/s00737-024-01490-w" },
  ],
  related: [
    { label: "How to explain PMS to your boyfriend", href: "/learn/explain-pms-to-your-boyfriend" },
    { label: "What he can do on a difficult evening", href: "/learn/support-partner-during-pms#what-helps" },
    { label: "A cycle app he can use on his own phone", href: "/learn/cycle-app-for-my-boyfriend" },
  ],
};

export const metadata = guideMetadata(guide);

export default function Page() {
  return <PartnerGuide guide={guide} />;
}
