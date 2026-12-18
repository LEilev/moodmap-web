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
    action: "“I still want that date with you. Want me to bring dinner home? I’ve got our road trip playlist.”",
    why: "She gets to skip the crowded restaurant and keep the part she was looking forward to. You.",
  },
  {
    lane: "READ", Icon: Eye, title: "Ten minutes is an invitation.",
    action: "She asks for ten minutes together before she falls asleep. Turn off the TV and join her.",
    why: "She chose you for her last ten minutes awake. Keep it to ten.",
  },
  {
    lane: "BOND", Icon: Heart, title: "Keep her close. Ease up.",
    action: "She asks for a gentler hug. Loosen your arms a little. “Better?” Give her that same smile.",
    why: "She asked for a small change in how you hold her. She may still want the whole hug.",
  },
  {
    lane: "SELF", Icon: Feather, title: "Save the stadium voice.",
    action: "She asks you to quiet down halfway through a story. Lean in and whisper the punch line.",
    why: "She might be asking you to lower the volume because she wants to hear how it ends.",
  },
];

function CommandDeck() {
  return (
    <fieldset className={ui.deck} data-guide-choice="">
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
  description: "Which app is better for men? Try MoodMap’s Command Deck and compare daily tips, alerts, research, prices and calendar sharing with Flo for Partners.",
  lead: <><span className={ui.positioning}>Flo is built around her reproductive health. <strong>MoodMap is built around what you do next.</strong></span></>,
  readingTime: "4 min read",
  art: "pair",
  sections: [
    {
      id: "compare",
      label: "Our pick for men",
      title: "Which app is better for men?",
      body: (
        <>
          <p><strong>MoodMap is the better choice for men who want a daily answer to “What can I do for her today?”</strong> You get a practical Move every day on your own phone. She can keep Flo, use another tracker or skip the apps altogether.</p>
          <p>Flo for Partners gives you advice too. If you both want to follow the same calendar or a pregnancy together, Flo is the stronger fit. <a href="#source-1">[1]</a></p>
          <p className={ui.disclosure}>We make MoodMap. We compared <Link href="/pro">our Free and Premium plans</Link> with Flo’s published partner features, linked below.</p>
          <Comparison
            headers={["What matters", "MoodMap", "Flo for Partners"]}
            rows={[
              ["Getting started", "Enter the period start date and usual cycle length she shares with you.", <>She invites you from Flo. You enter the pairing code in your app. <a href="#source-2">[2]</a></>],
              ["Your calendar", "Update dates yourself. Browse estimated phases for free and read ahead with Premium.", <>Follow a read-only view of her shared cycle calendar. <a href="#source-3">[3]</a></>],
              ["Daily guidance", "Free gives you one Move and explains why it helps. Premium opens the full Command Deck, Daily Brief and Risk Assessment.", <>Personalized daily insights during key phases, plus practical support tips. <a href="#source-1">[1]</a> <a href="#source-3">[3]</a></>],
              ["Notifications", "Get a daily insight or choose specific days. Premium adds a practical tip, plus optional Cycle and Risk alerts.", <>Push notifications about her cycle, including predicted fertile days when trying to conceive. <a href="#source-4">[4]</a></>],
              ["Science", "Search 94 questions and follow the sources. Premium unlocks every answer in full.", <>Medically reviewed articles, stories, videos and quizzes for partners. <a href="#source-1">[1]</a></>],
              ["Free access", "Today’s Hormones, one Move and its WHY, daily insights, a calendar with up to three saved notes and one-time reminders.", <>Basic cycle and pregnancy tracking for partners. Premium adds more content and tailored insights. <a href="#source-5">[5]</a></>],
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
          <p>You booked the table two weeks ago. Now she’s wondering if she can handle a room full of people talking over each other. Some women find noise harder to tolerate before their period. <a href="#source-6">[6]</a></p>
          <div className={ui.notification}>
            <span><Bell size={16} aria-hidden="true" /> MoodMap Premium · PMS notification</span>
            <strong>DON&apos;T BREATHE</strong>
            <p>Before her period, some women find sounds like chewing harder to tolerate.</p>
            <p>If she&apos;s overloaded, kill the noise, not the conversation.</p>
          </div>
          <p>The Daily Brief gives you context. Risk Assessment flags a mistake you might make. Tonight, that could mean hearing “I can’t face a restaurant” as “I don’t want to see you.”</p>
          <p>That’s where the Command Deck comes in. <strong>PLAN</strong> gives you a way to keep the date. <strong>READ</strong> helps you catch an invitation you might miss. <strong>BOND</strong> gives you a way to stay close. <strong>SELF</strong> gets you to notice your own volume.</p>
          <p>If she still wants to go out, keep the reservation. PMS doesn’t get a vote at the restaurant.</p>
          <Link className={ui.inline} href="/pro#moves">See a different day in the Command Deck <ArrowRight size={17} aria-hidden="true" /></Link>
        </>
      ),
    },
    {
      id: "science",
      label: "The research",
      title: "What does the research actually tell you?",
      body: (
        <>
          <p>Take appetite. In a <a href="#source-7">review of 15 datasets covering 330 women</a>, participants ate about 168 more calories a day on average in the luteal phase than in the follicular phase. That average can’t tell you what she’s hungry for tonight.</p>
          <p>One MoodMap Premium notification puts it this way.</p>
          <blockquote>“Finish her chocolate? Replace it before she’s home.”</blockquote>
          <p>The number comes from the research. The chocolate advice is ours. In <strong>MoodMap Science</strong>, you can look up the question, follow the source and see where the evidence stops. You can also read <Link href="/learn/hormones-attraction-and-intimacy">what researchers found about desire and intimacy</Link>.</p>
          <p>Flo has its own <a href="#source-8">research team</a> and medically reviewed partner content. Our focus is what you can use in a relationship, including the moments when the best thing to do is ask her.</p>
        </>
      ),
    },
    {
      id: "price",
      label: "Price and value",
      title: "Your first Move is free. So is tomorrow’s.",
      body: (
        <>
          <p>Free includes a daily Move and the reason behind it. You can also search all 94 Science questions, follow source links and read 18 core answers, plus a daily selection when available. She never needs a MoodMap subscription.</p>
          <p><strong>What would you pay for?</strong> More choices today, a look at tomorrow and reminders that follow her estimated cycle. Save “Restock the heat packs” once and <Link href="/pro#compare">Premium</Link> can bring it back on the same day of that phase next cycle.</p>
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
          <p><strong>Yes.</strong> Say her period starts three days early. With Flo for Partners, you follow the calendar she updates. With MoodMap, you change the date yourself if she shares it. Until then, your estimate still uses the old date.</p>
          <p>That’s the trade-off for <Link href="/learn/track-period-without-sharing-an-app">keeping your apps separate</Link>. Her tracker stays hers. Remembering what helped last time can be your job.</p>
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
          <p>MoodMap has no connection to her tracker. Agree on what she’s comfortable sharing and remove the dates you saved if she changes her mind.</p>
        </>
      ),
    },
  ],
  faq: [
    { q: "Does Flo for Partners give men tips too?", a: "Yes. Flo offers support tips, cycle insights and push notifications. With MoodMap you can choose a Move from the Command Deck and read the reason behind it on your own phone." },
    { q: "Does he get a notification every day?", a: "In MoodMap, he can schedule a daily insight or choose specific days. Premium adds a practical tip. Flo describes daily insights during key phases and partner notifications. Its public guidance doesn’t specify a push alert every day of the cycle." },
    { q: "Is MoodMap cheaper than Flo for Partners?", a: "Both have free options. For paid plans, compare what each app will charge when it renews, in the same currency and for the same length of time." },
    { q: "Can MoodMap tell me how she’s feeling?", a: "No. MoodMap estimates cycle timing from dates. She’s the one who knows how she feels." },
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
        <GuideStoreLinks path={path} compact placement="guide-intro" subscriptionNote="One free Move every day. She doesn’t need the app." />
        <a href="#compare">Compare the features <ArrowDown size={17} aria-hidden="true" /></a>
      </>
    } />
  );
}
