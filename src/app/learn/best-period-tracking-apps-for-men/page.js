import Link from "next/link";
import { dayOneRead } from "../../../lib/move-examples.mjs";
import GuideMove from "../GuideMove";
import { Comparison, EarlyStoreLinks, PartnerGuide, guideMetadata } from "../PartnerGuide";

const path = "/learn/best-period-tracking-apps-for-men";
const guide = {
  path,
  title: "Best Period Tracking Apps for Men",
  heading: ["Best period tracking apps", "for men"],
  label: "Choosing an app",
  description: "Compare MoodMap, DuoSync, Flo for Partners and Clue Connect. See which apps give you a free calendar, daily guidance and reminders on your own phone.",
  lead: "For your own calendar, MoodMap gives you free cycle tracking, daily hormone explanations, practical advice and reminders. DuoSync has a free timeline and daily suggestions. For a shared view of her existing calendar, compare Flo for Partners and Clue Connect.",
  readingTime: "4 min read",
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
          <p>We make MoodMap. We used our app and the published guides for DuoSync, Flo and Clue to compare four apps. We checked who updates the dates, what you can see on your phone and who needs a subscription.</p>
          <Comparison
            headers={["Option", "Choose it if", "What it takes"]}
            rows={[
              ["MoodMap", "You want your own calendar, hormone charts and practical guidance for today.", "Enter a date she shares. The full calendar, adjustable PMS window, hormone explanations, daily notifications and personal reminders are free."],
              ["DuoSync", "You want a home screen widget and reminders for birthdays and anniversaries.", "Enter the dates she shares. The timeline and daily suggestions are free. The full calendar and advance phase alerts require Premium."],
              ["Flo for Partners", "She wants to share her Flo calendar and you want updates.", "She sends a pairing code. Basic access is free."],
              ["Clue Connect", "You want a simple view of her cycle in Clue.", "She needs Clue Plus. You can view for free."],
              ["A phone reminder", "You have one job to remember.", "Set a time for the task. No cycle dates needed."],
            ]}
          />
          <EarlyStoreLinks path={path} placement="best-after-table" />
          <h3>How do MoodMap and DuoSync compare?</h3>
          <p>Both work on your phone without a second app on hers. DuoSync can remind you a week before your anniversary. <a href="#source-7">[7]</a> <a href="#source-8">[8]</a> MoodMap Premium can remind you to restock the heat packs on the first day of each period. When you update a start date, future reminders follow the new estimate. <a href="#source-9">[9]</a></p>
          <p>In DuoSync’s Day 26 example, you send her a sweet voice message. <a href="#source-10">[10]</a> MoodMap asks whether you owe her an apology for snapping before dinner. See the two examples and try three days of advice in <Link href="/learn/moodmap-vs-duosync#day-26">MoodMap vs DuoSync</Link>.</p>
        </>
      ),
    },
    {
      id: "daily-guidance",
      label: "What’s free in MoodMap",
      title: "What do you actually get for free in MoodMap?",
      body: (
        <>
          <p><strong>Today’s full hormone explanation is free.</strong> On the first day of her period, you can read why her mood might lift just as the cramps kick in. On select days, open “A closer look” with Premium for more detail.</p>
          <p>To <Link href="/learn/period-tracking-for-men#get-started">set up MoodMap</Link>, enter one date she shares. Use the day her last period started or the day she expects her next one. Here’s what you can keep using for free. <a href="#source-1">[1]</a> <a href="#source-9">[9]</a></p>
          <ul>
            <li><strong>PMS support.</strong> <Link href="/learn/support-partner-during-pms#pms-examples">Try six PMS situations</Link> from a collection of 60. In version 5.2.0, you get six for each day in the PMS window you set.</li>
            <li><strong>Plan ahead.</strong> See her estimated next period, PMS, ovulation and fertile window. Adjust cycle length, bleeding days and the PMS window. If her period starts early, <Link href="/learn/period-tracking-for-men#update-a-date">update the date</Link> and the estimates shift with it.</li>
            <li><strong>Understand today.</strong> Check her estimated day and phase. Explore five hormone curves and use <Link href="/intelligence">Capacity</Link>, a planning score based on modeled hormone changes and expected bleeding days.</li>
            <li><strong>Get a heads-up.</strong> Choose a time for a <Link href="/pro#phase-period" data-mm-placement="guide-preview">daily notification</Link> every day or on days MoodMap selects. Save up to three calendar notes, each with an optional one-time reminder.</li>
            <li><strong>Check the science.</strong> Search 94 questions, open the original sources and read 18 core answers. The daily pick is also free when available and may be one of those 18.</li>
            <li><strong>Know what to do.</strong> Explore eight topics in the PMS guide. Preview the Daily Brief and Risk Assessment and get a daily Move with its full WHY.</li>
          </ul>
          <p>Here’s an example of a free Move on the first day of her period.</p>
          <GuideMove move={dayOneRead} when="Day 1" whyLabel="Why does this help?" href="/pro#moves" linkText="Try four Day 1 Moves" />
          <p>Want to plan for the weekend? Premium lets you read ahead, choose from every Move and get a practical tip in the notification itself. <Link href="/pro#compare">Compare Free and Premium</Link>.</p>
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
          <p>You can see period days and estimates for PMS, ovulation and fertile days. She can also choose to share flow intensity and cramps. She decides whether to include the past three cycles. You both need Clue accounts. She needs Clue Plus to share. Viewing is free. <a href="#source-5">[5]</a></p>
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
      a: "Yes. MoodMap and DuoSync let you enter the dates she chooses to share on your own phone. Flo for Partners and Clue Connect let you follow a calendar she shares from her account.",
    },
    {
      q: "What should we check before paying for a subscription?",
      a: "Decide which feature you’d actually use, then check whose account needs the upgrade. If she already pays for Clue Plus, for example, you can join her through Clue Connect for free.",
    },
    {
      q: "What if my girlfriend wants me to remember what helped last month?",
      a: "If she loved the soup you brought over on day one, save “Get the chicken soup from Rosa’s. Extra lemon.” MoodMap Free lets you save up to three calendar notes, each with an optional one-time reminder. Want the same reminder next cycle? Premium can repeat it for you.",
    },
  ],
  sources: [
    { title: "MoodMap · Period Tracker for Men", url: "https://moodmap-app.com/learn/period-tracking-for-men" },
    { title: "Flo · Setting up Flo for Partners", url: "https://help.flo.health/hc/en-us/articles/19871976024596-How-do-I-set-up-Flo-for-Partners" },
    { title: "Flo · What your partner can see", url: "https://help.flo.health/hc/en-us/articles/19872048333972-What-data-will-be-shared-with-my-partner" },
    { title: "Flo · Free and Premium partner access", url: "https://help.flo.health/hc/en-us/articles/20524949465876-Do-I-need-to-have-a-subscription-to-access-Flo-for-Partners" },
    { title: "Clue · Sharing cycle data with a partner", url: "https://support.helloclue.com/hc/en-us/articles/29049992708509-How-to-share-cycle-data-with-a-partner-friend-or-family-member" },
    { title: "Apple · Using Reminders on iPhone", url: "https://support.apple.com/en-us/102484" },
    { title: "DuoSync · Free timeline, daily suggestions and Premium features", url: "https://duosync.io/best-period-tracker-apps-with-partner-mode-for-men-2026/" },
    { title: "DuoSync · Birthday, anniversary and custom reminders", url: "https://duosync.io/duosync-period-tracker-for-partners/" },
    { title: "MoodMap · Free and Premium features", url: "https://moodmap-app.com/pro" },
    { title: "DuoSync · Day 26 example on Google Play", url: "https://play.google.com/store/apps/details?hl=en-US&id=com.duosync.app" },
  ],
  related: [
    { label: "Tracking without sharing an app", href: "/learn/track-period-without-sharing-an-app" },
    { label: "MoodMap vs Flo for Partners", href: "/learn/moodmap-vs-flo-for-partners" },
    { label: "Supporting her during PMS", href: "/learn/support-partner-during-pms" },
  ],
};

export const metadata = guideMetadata({ ...guide, title: "Best Period Tracker for Men? 4 Apps Compared" });

export default function Page() {
  return <PartnerGuide guide={guide} />;
}
