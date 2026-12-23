import { DAILY_EXAMPLES } from "../../../lib/notification-examples.mjs";
import { dayOneRead } from "../../../lib/move-examples.mjs";
import { Fragment } from "react";
import Link from "next/link";
import { ArrowDown, Coffee, Eye, Feather, Heart, Bell, ArrowRight } from "lucide-react";
import { GuideStoreLinks } from "../../../components/GuideArticle";
import { Comparison, PartnerGuide, guideMetadata } from "../PartnerGuide";
import PriceCheck from "./PriceCheck";
import ui from "./FloComparison.module.css";

const path = "/learn/moodmap-vs-flo-for-partners";

// Short web adaptations of the English PMS day 27 cards. The free Move
// can vary. The four selections here illustrate the lanes, not a daily quota.
const moves = [
  {
    lane: "PLAN", Icon: Coffee, title: "Bring the date home.",
    action: "“I still want that date with you. How about dinner here? I’ll pick up the food. I’ve got our road trip playlist.”",
    why: "She can be counting the minutes until she sees you and dreading a room full of voices.",
  },
  {
    lane: "READ", Icon: Eye, title: "Which part did she cancel?",
    action: "“I’ve been looking forward to tonight all week. I just can’t do that restaurant.” Read it again. The restaurant is the part she wants to change.",
    why: "It’s easy to hear the last sentence and forget the first one.",
  },
  {
    lane: "BOND", Icon: Heart, title: "Lower the volume. Keep the voltage.",
    action: "She asks for a gentler hug. Loosen your arms a little. “Better?” Give her that same smile.",
    why: "If her chest is sore, she may want a lighter touch and every bit as much affection.",
  },
  {
    lane: "SELF", Icon: Feather, title: "Save the stadium voice.",
    action: "She asks you to quiet down halfway through a story. Lean in and whisper the punch line.",
    why: "You heard “I’m tired of listening to you.” She might be leaning in to hear how it ends.",
  },
];

function CommandDeck() {
  return (
    <fieldset id="command-deck" className={ui.deck} data-guide-choice="">
      <legend className="sr-only">Explore four MoodMap Command Deck examples</legend>
      <p className={ui.kicker}>Command Deck <span>·</span> PMS example</p>
      <div className={ui.lanes}>
        {moves.map(({ lane, Icon, title, action, why }, index) => (
          <Fragment key={lane}>
            <input type="radio" className="sr-only" id={`move-${lane}`} value={lane} name="move" aria-controls={`example-${lane}`} defaultChecked={index === 0} />
            <label htmlFor={`move-${lane}`}><Icon size={16} aria-hidden="true" />{lane}</label>
            <div className={ui.move} data-move={lane} id={`example-${lane}`}>
              <p className={ui.title}>{title}</p>
              <p>{action}</p>
              <p className={ui.why}><strong>WHY</strong> {why}</p>
            </div>
          </Fragment>
        ))}
      </div>
    </fieldset>
  );
}

const guide = {
  path,
  title: "MoodMap vs Flo for Partners",
  heading: ["MoodMap vs", "Flo for Partners"],
  label: "Period trackers for men",
  description: "MoodMap vs Flo for Partners. See how she might feel today, what you could misread and what to do next. Try four Moves and compare features and prices.",
  lead: <><span className={ui.positioning}>Follow the calendar she shares in Flo. <strong>Or keep your own with MoodMap.</strong></span></>,
  readingTime: "5 min read",
  art: "pair",
  sections: [
    {
      id: "compare",
      label: "Our pick for men",
      title: "Which app is better for men?",
      body: (
        <>
          <p><strong>She can keep Flo either way.</strong> With Flo for Partners, you see the dates she updates in her shared calendar. <a href="#source-1">[1]</a> With MoodMap, you enter the dates she shares with you. Both apps offer practical tips.</p>
          <p className={ui.disclosure}>We make MoodMap. We compared <Link href="/pro">our Free and Premium plans</Link> with Flo’s published partner features, linked below.</p>
          <Comparison
            headers={["What matters", "MoodMap", "Flo for Partners"]}
            rows={[
              ["Getting started", "Start with the day her last period began or the day she expects her next one. No account required.", <>She invites you from Flo. You enter the pairing code in your app. <a href="#source-2">[2]</a></>],
              ["Your calendar", "Update the period start date or cycle length for free. The calendar recalculates estimates for her next period, PMS, ovulation and fertile window.", <>Follow a read-only view of her shared cycle calendar. <a href="#source-3">[3]</a></>],
              ["Daily guidance", "Read today’s full hormone explanation for free. Preview the Daily Brief and Risk Assessment and get one Move with its WHY. In version 5.2.0, explore six situations per day in the PMS window.", <>Personalized daily insights during key phases, plus practical support tips. <a href="#source-1">[1]</a> <a href="#source-3">[3]</a></>],
              ["Notifications", "Get a free insight at your chosen time, every day or on days MoodMap selects. Premium adds a tip to the notification and optional Cycle and Risk alerts.", <>Push notifications about her cycle, including predicted fertile days when trying to conceive. <a href="#source-4">[4]</a></>],
              ["Science", "Search 94 questions and follow the sources. Free includes 18 core answers and a daily pick when available. Premium unlocks all 94.", <>Medically reviewed articles, stories, videos and quizzes for partners. <a href="#source-1">[1]</a></>],
              ["Free access", "Explore the hormone chart and calendar, track estimated phases and save up to three calendar notes, each with an optional one-time reminder.", <>Basic cycle and pregnancy tracking for partners. Premium adds more content and tailored insights. <a href="#source-5">[5]</a></>],
            ]}
          />
        </>
      ),
    },
    {
      id: "today",
      label: "The Command Deck",
      title: "She wants the date. The restaurant sounds exhausting.",
      body: (
        <>
          <p>You booked the table two weeks ago. At five, she texts, “I’ve been looking forward to tonight all week. I just can’t do that restaurant.”</p>
          <div className={ui.notification}>
            <span><Bell size={16} aria-hidden="true" /> MoodMap Premium · PMS notification</span>
            <strong>{DAILY_EXAMPLES.pms.hook}</strong>
            <p>{DAILY_EXAMPLES.pms.body} <span>{DAILY_EXAMPLES.pms.premiumAddition}</span></p>
          </div>
          <p><strong>Daily Brief.</strong> Before her period, everyday sounds can feel unusually intense. Imagine a dozen conversations, clattering plates and a speaker right above your table. <a href="#source-6">[6]</a></p>
          <p><strong>Risk Assessment.</strong> You’re about to cancel the whole date.</p>
          <p><strong>Your Move.</strong> Call the restaurant. Ask if you can get her favorite dish to go. Then text her.</p>
          <blockquote>“I can get your favorite ravioli to go. Still want to dress up for dinner in our kitchen?”</blockquote>
          <p>That’s one way to use <strong>PLAN</strong>. Premium opens the full Command Deck. Try <strong>READ</strong>, <strong>BOND</strong> and <strong>SELF</strong> <a href="#command-deck">at the top of this page</a>.</p>
          <h3>What changes on Day 1?</h3>
          <p>Take <Link href="/learn/menstrual-cycle-phases-for-partners#window-menstruation">the first day of her period</Link>. Her mood can lift just as the cramps kick in. She’s laughing at your story, then she doubles over halfway through the punch line.</p>
          <blockquote>{dayOneRead.title}</blockquote>
          <p>Pause the story. Check in. Get the heating pad if she wants it. When she asks, “So what happened next?” pick up right where you left off.</p>
          <Link className={ui.inline} href="/pro#moves">Try four Day 1 Moves <ArrowRight size={17} aria-hidden="true" /></Link>
        </>
      ),
    },
    {
      id: "science",
      label: "The research",
      title: "From a research paper to your lock screen",
      body: (
        <>
          <p>Take appetite. In a <a href="#source-7">review of 15 datasets covering 330 women</a>, participants ate about 168 more calories a day on average in the luteal phase than in the follicular phase. That’s a group average. Her favorite chocolate is a detail you already know.</p>
          <p>Here’s the tip Premium adds to that day’s notification.</p>
          <blockquote>{DAILY_EXAMPLES.chocolate.premiumAddition}</blockquote>
          <p>The number comes from the research. The chocolate advice is ours. <strong>MoodMap Science puts 94 questions in your pocket.</strong> Search a topic, read the findings and follow the original sources. Want to go deeper? Start with <Link href="/learn/hormones-attraction-and-intimacy">desire and intimacy</Link>.</p>
          <p>Flo has its own <a href="#source-8">research team</a> and medically reviewed partner content. MoodMap puts the WHY right under each Move. You can see what makes a particular suggestion worth trying today.</p>
        </>
      ),
    },
    {
      id: "price",
      label: "Price and value",
      title: "What can you do without a subscription?",
      body: (
        <>
          <p><strong>With MoodMap Free, you can plan for tonight.</strong> Check her estimated cycle day, see what’s changing on the hormone chart and read the full explanation. Open today’s Move to see what you could try and why it might help.</p>
          <p><strong>What would you pay for?</strong> <Link href="/pro#compare">Premium</Link> opens the full Command Deck, Daily Brief and Risk Assessment. You can read ahead and set reminders that follow her estimated cycle.</p>
          <p>Say the two of you loved that date at home. In MoodMap 5.2.0, Premium lets you tap “Remember for next time” on selected Moves in Today. Save the name of the place that got her order right. That note can come back in the app at the start of the next estimated PMS window.</p>
          <p>Flo also offers free partner access. For Premium, compare the renewal prices you see in each app. <a href="#source-9">Flo runs promotions</a>, so the first payment can be misleading.</p>
          <PriceCheck />
        </>
      ),
    },
    {
      id: "change",
      label: "Keeping dates current",
      title: "Can she keep Flo while I use MoodMap?",
      body: (
        <>
          <p><strong>Yes.</strong> Say her period starts three days early. With Flo for Partners, you follow the calendar she updates. With MoodMap, you <Link href="/learn/period-tracking-for-men#update-a-date">enter the new date she shares</Link> and the calendar updates your estimates.</p>
          <p><Link href="/learn/track-period-without-sharing-an-app">Keep your apps separate</Link> and put your own calendar to work. If heat patches helped last time, save a reminder to restock them before her next period.</p>
        </>
      ),
    },
    {
      id: "sharing",
      label: "Privacy",
      title: "What stays private?",
      body: (
        <>
          <p>Flo keeps her personal notes and individual symptom entries private from her partner. She can stop sharing at any time. <a href="#source-10">[10]</a> <a href="#source-11">[11]</a></p>
          <p>MoodMap works independently on your phone. She keeps her tracker private and chooses which dates to share. If she changes her mind, remove the dates you saved.</p>
        </>
      ),
    },
  ],
  faq: [
    { q: "Can MoodMap help me understand how she’s feeling today?", a: "Yes. MoodMap uses her estimated cycle day to explain how she might be feeling, what you could misread and what to do next. She can be exhausted and still want to be close. Try asking, “Want ten minutes together before we go to sleep?”" },
    { q: "Does Flo for Partners give men tips too?", a: "Yes. Flo offers support tips, cycle insights and push notifications. MoodMap pairs its free daily hormone explanation with a Move you can try and the reasoning behind it. Premium lets you choose from the full Command Deck." },
    { q: "Does he get a notification every day?", a: "He chooses the time. MoodMap sends a free insight every day or on key days the app selects. Premium adds a practical tip to the notification. Flo describes daily insights during key phases and partner notifications. Its public guidance doesn’t specify a push alert every day of the cycle." },
    { q: "Is MoodMap cheaper than Flo for Partners?", a: "Both have free options. For paid plans, compare what each app will charge when it renews, in the same currency and for the same length of time." },
  ],
  sources: [
    { title: "Flo — Partner tips, articles and quizzes", url: "https://flo.health/product-tour/flo-for-partners" },
    { title: "Flo Help Center — Setting up Flo for Partners", url: "https://help.flo.health/hc/en-us/articles/19871976024596-How-do-I-set-up-Flo-for-Partners" },
    { title: "Flo Help Center — Data shared with a partner", url: "https://help.flo.health/hc/en-us/articles/19872048333972-What-data-will-be-shared-with-my-partner" },
    { title: "Flo Health on Google Play — Notifications for partners", url: "https://play.google.com/store/apps/details?id=org.iggymedia.periodtracker&hl=en-US&listing=males_track" },
    { title: "Flo Help Center — Free and paid partner access", url: "https://help.flo.health/hc/en-us/articles/20524949465876-Do-I-need-to-have-a-subscription-to-access-Flo-for-Partners" },
    { title: "Office on Women’s Health — PMS and noise sensitivity", url: "https://womenshealth.gov/menstrual-cycle/premenstrual-syndrome" },
    { title: "Tucker et al., Nutrition Reviews (2025) — Energy intake across the menstrual cycle", url: "https://pubmed.ncbi.nlm.nih.gov/39008822/" },
    { title: "Flo — Science and research team", url: "https://flo.health/science-and-research" },
    { title: "Flo Help Center — Premium prices and promotions", url: "https://help.flo.health/hc/en-us/articles/4411278780564-What-is-the-price-for-a-Flo-subscription" },
    { title: "Flo Help Center — Private notes and symptoms", url: "https://help.flo.health/hc/en-us/articles/19872024107284-Can-my-partner-edit-my-data-or-see-my-symptoms-and-personal-notes" },
    { title: "Flo Help Center — Ending partner access", url: "https://help.flo.health/hc/en-us/articles/19872084558612-Can-I-stop-sharing-at-any-time" },
  ],
  related: [
    { href: "/pro", label: "Compare MoodMap Free and Premium" },
    { href: "/learn/best-period-tracking-apps-for-men", label: "Compare more apps for partners" },
    { href: "/learn/support-partner-during-pms", label: "How to support her during PMS" },
  ],
};

export const metadata = guideMetadata(guide);

export default function Page() {
  return (
    <PartnerGuide guide={guide} preview={<CommandDeck />} actions={
      <>
        <GuideStoreLinks path={path} compact placement="guide-intro" subscriptionNote="Free calendar and daily hormone guidance. She doesn’t need the app." />
        <a href="#compare">Compare the features <ArrowDown size={17} aria-hidden="true" /></a>
      </>
    } />
  );
}
