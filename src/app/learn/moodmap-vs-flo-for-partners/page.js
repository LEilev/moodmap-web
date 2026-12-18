import Link from "next/link";
import { Comparison, PartnerGuide, guideMetadata } from "../PartnerGuide";

const guide = {
  path: "/learn/moodmap-vs-flo-for-partners",
  title: "MoodMap vs Flo for Partners",
  heading: ["MoodMap vs", "Flo for Partners"],
  label: "Choosing an app",
  description: "Compare MoodMap and Flo for Partners. See how setup, shared calendars, free features and daily tips work, and what happens when a date changes.",
  lead: "Choose MoodMap for daily advice on your own phone. Choose Flo for Partners if she uses Flo and wants to share her cycle calendar with you.",
  readingTime: "3 min read",
  action: "Compare the features",
  art: "pair",
  example: {
    label: "Which setup suits you?",
    choices: [
      { id: "solo", label: "My phone only", title: "Try MoodMap", body: "Enter the dates she shares with you. She can keep using any tracker she likes." },
      { id: "linked", label: "Shared calendar", title: "Try Flo for Partners", body: "She sends a code. You can follow her cycle in Flo without entering dates twice." },
    ],
  },
  sections: [
    {
      id: "compare",
      label: "At a glance",
      title: "What’s different about the two apps?",
      body: (
        <>
          <p>Both apps help you follow her cycle. The biggest difference is who updates the calendar when her period starts.</p>
          <Comparison
            headers={["Feature", "MoodMap", "Flo for Partners"]}
            rows={[
              ["Setup", "You enter her last period start date and usual cycle length.", "She invites you from Flo. You enter her code in your Flo app."],
              ["Calendar", "You maintain a separate estimate on your phone.", "You get a read-only view of her shared cycle calendar."],
              ["Free access", "Today’s hormone explanation, one practical Move with its WHY and optional daily insights.", "Basic cycle and pregnancy tracking for partners."],
              ["Paid extras", "All daily Moves, guidance for other days, extra alerts and repeating reminders.", "Additional content including expert articles, tailored insights, videos and quizzes."],
            ]}
          />
          <p>We make MoodMap. We compared <Link href="/pro">our Free and Premium features</Link> with Flo’s published instructions for <a href="#source-1">setup</a>, <a href="#source-2">sharing</a> and <a href="#source-3">subscription access</a>.</p>
        </>
      ),
    },
    {
      id: "change",
      label: "When dates change",
      title: "Her period starts three days early. Who updates it?",
      body: (
        <>
          <h3>With Flo for Partners</h3>
          <p>She logs the new date in Flo. Your partner view follows the calendar she shares. If you’ve ever compared two calendars over breakfast and found two different dates, keeping one record may be reason enough to choose Flo. <a href="#source-2">[2]</a></p>
          <h3>With MoodMap</h3>
          <p>If she tells you it started today, update the period start date on your phone. Until you do, MoodMap works from the previous estimate. That extra step is the trade-off for <Link href="/learn/track-period-without-sharing-an-app">keeping the apps separate</Link>.</p>
        </>
      ),
    },
    {
      id: "today",
      label: "Daily support",
      title: "What could you do differently tonight?",
      body: (
        <>
          <p>She texts you on the way home. “I’m glad it finally started. My back is killing me.” You’re already at the store.</p>
          <blockquote>“I’ve got dinner. Do you want the usual heat patches?”</blockquote>
          <p>That’s the kind of small decision MoodMap’s daily suggestions are designed for. Free gives you one Move in the app. With Premium, you can pick another approach or set a reminder to restock the patches next cycle.</p>
          <p>Flo also gives partners insights at key points in the cycle. If you’re following a pregnancy together, Flo offers updates about the pregnancy too. That’s a reason to pick Flo. <a href="#source-2">[2]</a></p>
        </>
      ),
    },
    {
      id: "sharing",
      label: "What’s shared",
      title: "Can I see her personal notes?",
      body: (
        <>
          <p>Flo says partners can’t see her private notes or the individual symptoms she logs. She can end sharing in Flo’s Partner tab. <a href="#source-4">[4]</a> <a href="#source-5">[5]</a></p>
          <p>MoodMap has no connection to her tracker. Agree on what she’s happy for you to save. If that changes, you’re responsible for removing what you entered on your phone.</p>
        </>
      ),
    },
  ],
  faq: [
    { q: "She already uses Flo. Does she have to switch?", a: "No. If she wants a linked calendar, try Flo for Partners first. If she prefers keeping Flo to herself, you can use MoodMap with the dates she chooses to share." },
    { q: "Do we both have to pay for Flo for Partners?", a: "No. Flo offers basic partner access for free. Extra content is available with Premium." },
    { q: "Can MoodMap import her Flo calendar?", a: "No. You enter the dates yourself. A cycle estimate cannot tell you how she feels today." },
  ],
  sources: [
    { title: "Flo Help Center — Setting up Flo for Partners", url: "https://help.flo.health/hc/en-us/articles/19871976024596-How-do-I-set-up-Flo-for-Partners" },
    { title: "Flo Help Center — Data shared with a partner", url: "https://help.flo.health/hc/en-us/articles/19872048333972-What-data-will-be-shared-with-my-partner" },
    { title: "Flo Help Center — Free and paid partner access", url: "https://help.flo.health/hc/en-us/articles/20524949465876-Do-I-need-to-have-a-subscription-to-access-Flo-for-Partners" },
    { title: "Flo Help Center — Private notes and symptoms", url: "https://help.flo.health/hc/en-us/articles/19872024107284-Can-my-partner-edit-my-data-or-see-my-symptoms-and-personal-notes" },
    { title: "Flo Help Center — Ending partner access", url: "https://help.flo.health/hc/en-us/articles/19872084558612-Can-I-stop-sharing-at-any-time" },
  ],
  related: [
    { href: "/learn/best-period-tracking-apps-for-men", label: "Compare more apps for partners" },
    { href: "/learn/period-tracking-for-men", label: "Set up MoodMap on your phone" },
    { href: "/learn/support-partner-during-pms", label: "How to support her during PMS" },
  ],
};

export const metadata = guideMetadata(guide);

export default function Page() {
  return <PartnerGuide guide={guide} />;
}
