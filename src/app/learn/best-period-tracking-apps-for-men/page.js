import Link from "next/link";
import { dayOneRead } from "../../../lib/move-examples.mjs";
import GuideMove from "../GuideMove";
import { Comparison, PartnerGuide, guideMetadata } from "../PartnerGuide";

const guide = {
  path: "/learn/best-period-tracking-apps-for-men",
  title: "Best Period Tracking Apps for Men",
  heading: ["Best period tracking apps", "for men"],
  label: "Choosing an app",
  description: "Compare MoodMap, Flo for Partners and Clue Connect by what you can see, who needs an account and what’s free. Find out when a simple reminder is enough.",
  lead: "Choose MoodMap to understand how she may be feeling today and get one practical way to help. For a shared view of her existing calendar, compare Flo for Partners and Clue Connect.",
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
              ["MoodMap", "You want to understand her cycle and know what to do today.", "Enter the dates she shares. Get one free Move and its WHY each day."],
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
      label: "A free daily Move",
      title: "What do you actually get for free in MoodMap?",
      body: (
        <>
          <p><strong>You get one free Move every day and the reason it helps.</strong> To <Link href="/learn/period-tracking-for-men#get-started">set up MoodMap</Link> on your phone, enter the period start date and usual cycle length she shares. You’re the one who <Link href="/learn/period-tracking-for-men#update-a-date">updates the dates</Link>. <a href="#source-1">[1]</a></p>
          <p>The free selection can change. Here’s one example from the first day of her period. Open the WHY to see what you might have missed.</p>
          <GuideMove move={dayOneRead} when="Day 1" whyLabel="Why does this help?" href="/pro#moves" linkText="Try four Day 1 Moves" />
          <p>With Premium, you can choose from all of today’s Moves and get a tip in the <Link href="/pro#phase-period" data-mm-placement="guide-preview">daily notification</Link> too. <Link href="/pro#compare">Compare Free and Premium</Link>.</p>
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
          <p>Flo gives you a read-only view of her shared calendar. She can turn off sharing at any time. <a href="#source-2">[2]</a> <a href="#source-3">[3]</a> Basic cycle and pregnancy tracking are free for partners. <a href="#source-4">[4]</a> Compare daily tips and alerts in <Link href="/learn/moodmap-vs-flo-for-partners#compare">MoodMap vs Flo for Partners</Link>.</p>
          <h3>Clue Connect</h3>
          <p>Clue is a good fit if she wants to share timing while keeping her symptom entries to herself. You see period days and estimates for PMS, ovulation and fertile days. Her logged pain, energy and mood stay out of your view. You both need Clue accounts, and only the person sharing needs Clue Plus. <a href="#source-5">[5]</a></p>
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
      q: "What should we check before paying for a subscription?",
      a: "Decide which feature you’d actually use, then check whose account needs the upgrade. If she already pays for Clue Plus, for example, you can join her through Clue Connect for free.",
    },
    {
      q: "What if my girlfriend wants me to remember what helped last month?",
      a: "If she loved the soup you brought over on day one, save “Get the chicken soup from Rosa’s. Extra lemon.” You can save up to three notes and set one-time reminders for free. Want the same reminder next cycle? Premium can repeat it for you.",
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
