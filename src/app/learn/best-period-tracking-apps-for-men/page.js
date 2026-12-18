import Link from "next/link";
import { Comparison, PartnerGuide, guideMetadata } from "../PartnerGuide";

const guide = {
  path: "/learn/best-period-tracking-apps-for-men",
  title: "Best Period Tracking Apps for Men",
  heading: ["Best period tracking apps", "for men"],
  label: "Choosing an app",
  description: "Compare MoodMap, Flo for Partners and Clue Connect by what you can see, who needs an account and what’s free. Find out when a simple reminder is enough.",
  lead: "Choose MoodMap for daily ideas on your own phone. If she wants to share a calendar she already keeps, start with Flo for Partners or Clue Connect.",
  readingTime: "3 min read",
  action: "Compare the options",
  art: "choice",
  example: {
    label: "Ask her first",
    title: "“Would you like me to keep track too?”",
    body: "If all she wants is for you to remember the shopping, start with the shopping list.",
  },
  sections: [
    {
      id: "compare",
      label: "At a glance",
      title: "Which app fits the way you share?",
      body: (
        <>
          <p>We make MoodMap. We compared our features with Flo’s and Clue’s published instructions. We looked at setup, what a partner can see and who needs a subscription.</p>
          <Comparison
            headers={["Option", "Choose it if", "What it takes"]}
            rows={[
              ["MoodMap", "You want a practical idea each day.", "You enter the dates she shares. One daily Move is free."],
              ["Flo for Partners", "She wants to share her Flo calendar and you want updates.", "She sends a pairing code. Basic access is free."],
              ["Clue Connect", "You want a simple view of her cycle in Clue.", "She needs Clue Plus. You can view for free."],
              ["A phone reminder", "You have one job to remember.", "Set a time for the task. No cycle dates needed."],
            ]}
          />
        </>
      ),
    },
    {
      id: "daily-guidance",
      label: "Daily guidance",
      title: "MoodMap gives you a move to make",
      body: (
        <>
          <p>Say your girlfriend is happy to tell you when her period starts and wants to keep her tracker to herself. Enter the first day and her usual cycle length on your phone. You’ll update the start date yourself when the next period comes. <a href="#source-1">[1]</a></p>
          <p>Free gives you one action in the app each day and explains why it might help. If she gets cramps on day one, that could mean getting her heating pad ready while she’s on her way home. <Link href="/pro">Premium</Link> gives you more options and puts a practical tip in the daily notification.</p>
        </>
      ),
    },
    {
      id: "shared-calendar",
      label: "Sharing a calendar",
      title: "What will you see in Flo or Clue?",
      body: (
        <>
          <h3>Flo for Partners</h3>
          <p>If she already logs her cycle in Flo, you can skip keeping a second calendar. She sends a code, you enter it in Flo and you get a read-only view of her cycle calendar. She can turn off sharing at any time. <a href="#source-2">[2]</a> <a href="#source-3">[3]</a></p>
          <p>Flo also offers pregnancy updates. Basic cycle and pregnancy tracking are free for partners. Premium adds content such as videos and expert articles. <a href="#source-4">[4]</a></p>
          <h3>Clue Connect</h3>
          <p>Clue is a good fit if she wants to share timing while keeping her symptom entries to herself. You see period days and estimates for PMS, ovulation and fertile days. Her logged pain, energy and mood stay out of your view. You both need Clue accounts, and only the person sharing needs Clue Plus. <a href="#source-5">[5]</a></p>
          <p>For a closer look at keeping two calendars versus sharing one, read <Link href="/learn/moodmap-vs-flo-for-partners">MoodMap vs Flo for Partners</Link>.</p>
        </>
      ),
    },
    {
      id: "one-reminder",
      label: "One reminder",
      title: "When is a reminder enough?",
      body: (
        <>
          <p>She’s down to her last two pads. A reminder for the next time you pass the pharmacy may be all you need. On iPhone, Apple Reminders lets you set an alert for a time or place. <a href="#source-6">[6]</a></p>
          <blockquote>“Pick up the overnight pads. Size 4, with wings.”</blockquote>
          <p>Attach a photo of the pack to the reminder. That way you can make the trip without texting her a photo of the entire aisle.</p>
        </>
      ),
    },
  ],
  faq: [
    {
      q: "Can I use a period tracker without my girlfriend downloading it?",
      a: "Yes. With MoodMap, you can enter the dates she agrees to share on your own phone. Flo for Partners and Clue Connect use an invitation from her account.",
    },
    {
      q: "What if her period starts earlier than expected?",
      a: "With a separate tracker, update the start date if she shares it. If you’ve linked calendars, check the date in the shared view. Treat future dates as estimates.",
    },
    {
      q: "Can an app tell me what kind of support she wants?",
      a: "A cycle date can give you an idea to try. Ask her what worked last time. If a quiet walk together helped, suggest one after dinner.",
    },
  ],
  sources: [
    { title: "MoodMap · Period Tracker for Men", url: "https://moodmap-app.com/learn/period-tracking-for-men" },
    { title: "Flo · Setting up Flo for Partners", url: "https://help.flo.health/hc/en-us/articles/19871976024596-How-do-I-set-up-Flo-for-Partners" },
    { title: "Flo · What your partner can see", url: "https://help.flo.health/hc/en-us/articles/19872048333972-What-data-will-be-shared-with-my-partner" },
    { title: "Flo · Free and Premium partner access", url: "https://help.flo.health/hc/en-us/articles/20524949465876-Do-I-need-to-have-a-subscription-to-access-Flo-for-Partners" },
    { title: "Clue · Sharing cycle data with a partner", url: "https://support.helloclue.com/hc/en-us/articles/29049992708509-How-to-share-cycle-data-with-a-partner-friend-or-family-member" },
    { title: "Apple · Using Reminders on iPhone", url: "https://support.apple.com/en-us/102484" },
  ],
  related: [
    { label: "Tracking without sharing an app", href: "/learn/track-period-without-sharing-an-app" },
    { label: "MoodMap vs Flo for Partners", href: "/learn/moodmap-vs-flo-for-partners" },
    { label: "Supporting her during PMS", href: "/learn/support-partner-during-pms" },
  ],
};

export const metadata = guideMetadata(guide);

export default function Page() {
  return <PartnerGuide guide={guide} />;
}
