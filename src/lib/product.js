// Public product facts shared by pages, structured data and the public text mirrors.
// Update from a verified release. These summaries deliberately do not infer exact
// feature limits or subscription gates from older marketing copy.
const PRODUCT_NAME = "MoodMap Period Tracker for Men";

export const PRODUCT = Object.freeze({
  brand: "MoodMap",
  name: PRODUCT_NAME,
  premiumName: "MoodMap Premium",
  siteUrl: "https://moodmap-app.com",
  appleAppId: "6746102626",
  bundleId: "com.eilev.moodmapnextgen",
  androidPackage: "com.eilev.moodmapnextgen",
  appStoreUrl: "https://apps.apple.com/app/id6746102626",
  playStoreUrl: "https://play.google.com/store/apps/details?id=com.eilev.moodmapnextgen",
  supportEmail: "support@moodmap-app.com",
  factsReviewedOn: "2026-12-23",
  languages: [
    { code: "en", name: "English" },
    { code: "nb", name: "Norwegian Bokmål" },
    { code: "de", name: "German" },
    { code: "pt-BR", name: "Brazilian Portuguese" },
    { code: "es-419", name: "Latin American Spanish" },
    { code: "fr", name: "French" },
    { code: "it", name: "Italian" },
    { code: "pl", name: "Polish" },
  ],
  languageNote: "Language availability can vary by app version and platform; check the current store listing.",
  summary:
    `${PRODUCT_NAME} helps boyfriends and husbands follow a partner’s menstrual cycle, understand hormone changes and plan ahead on iPhone or Android.`,
  freeSummary:
    "MoodMap Free includes the cycle calendar, an interactive chart of five hormones and a full explanation of today’s hormone pattern. In version 5.2.0, each day in your PMS window has six practical situations. You can save a note to see in the app at the start of the next estimated PMS window. See her estimated cycle day and phase. Get a short Daily Brief, one thing you might misread in Risk Assessment and one complete Move with its WHY. Daily notifications, selected Science answers and up to three saved notes are free. You can add a one-time phone reminder to an ordinary calendar note. Phone alerts for PMS notes require Premium.",
  premiumSummary:
    "MoodMap Premium adds “A closer look” on selected days in Hormones, the full Daily Brief with an everyday scene, clues and examples in Risk Assessment, every Command Deck Move and WHY, full guidance for past and upcoming days and the complete Science library. It adds practical advice to daily notifications, optional Cycle and Risk alerts, unlimited notes and repeating reminders. In version 5.2.0 you can save a note directly from selected Moves in Today.",
  purchaseSummary:
    "Free to use. Optional Premium subscription in the app. Your app store shows local prices and subscription terms before purchase.",
  webPurchaseSummary:
    "Where MoodMap offers website checkout, Stripe displays the price and subscription terms before payment. For web billing, cancellation, refund or access questions, contact MoodMap support.",
  purchaseInstructions:
    "Download MoodMap from the App Store or Google Play, then open the app to view Premium options.",
  settingsSummary:
    "You can adjust cycle length, period length and the PMS window for free. Log a new period to update the calendar’s estimates for the next period, PMS, ovulation and the fertile window.",
  modelScope:
    "Start with the date her last period began or the date she expects her next one. MoodMap uses that date and the cycle length setting to estimate her cycle day. It matches that day to typical hormone patterns in a natural menstrual cycle and explains how they can affect mood, energy and desire.",
  dailyGuidance:
    "Open Hormones for the full explanation of today’s pattern. The Daily Brief describes how the day might feel for her. Risk Assessment highlights what you might misread. The Command Deck suggests ways to respond and explains why they can help.",
  privacySummary:
    "You can use MoodMap on your own phone without a shared account or symptom diary. The Privacy Policy explains how MoodMap handles cycle data, analytics, purchases and support requests.",
});

// Homepage-specific discovery metadata. Keep the official app name unchanged.
export const HOME_METADATA = Object.freeze({
  title: PRODUCT.name,
  description: "MoodMap is a free period tracker for men. Follow her estimated cycle day, explore the hormone chart and get daily guidance on mood, energy and intimacy.",
});

export const COMMAND_DECK_LANES = Object.freeze([
  { name: "PLAN", title: "Make the day easier", description: "Practical plans and support matched to the day’s possible energy and load." },
  { name: "READ", title: "Read the moment", description: "Notice what you might be missing before you respond." },
  { name: "BOND", title: "Sex, flirting and intimacy", description: "Ways to approach and build mutually wanted closeness, with attention to her response." },
  { name: "SELF", title: "Manage your own response", description: "Your tone, impulses, confidence, boundaries and reactions are the part you can work on directly." },
]);

// Share /pro’s access rows with the public text export. Counts here are
// product limits, never the number of Moves in a particular example day.
export const PLAN_COMPARISON = Object.freeze([
  {
    name: "Command Deck",
    free: "One complete Move each day and the WHY behind it",
    premium: "Every Move and WHY across PLAN, READ, BOND and SELF. Save notes from selected Moves in Today (5.2.0).",
  },
  {
    name: "Hormones",
    free: "Interactive chart and today’s full biological explanation",
    premium: "“A closer look” goes deeper into the biology on selected days",
  },
  {
    name: "Daily Brief",
    free: "A complete short reading with one way to approach today",
    premium: "The full Brief and a scene that shows an opportunity you might miss",
  },
  {
    name: "Risk Assessment",
    free: "One mistake you might make when reading the moment",
    premium: "Clues that help you tell different explanations apart, with examples",
  },
  {
    name: "Other days",
    free: "Browse dates and estimated phases",
    premium: "Read the full guidance for past and upcoming days",
  },
  {
    name: "PMS support",
    free: "Six situations per day in your PMS window. Save a note to see in the app next time.",
    premium: "Set an optional phone reminder for that PMS note",
  },
  {
    name: "Science",
    free: "Search, source links, 18 core answers and a daily selection when available",
    premium: "All 94 answers, with research findings and source links",
  },
  {
    name: "Daily notifications",
    free: "A cycle insight at your chosen time, every day or on days MoodMap selects",
    premium: "The same insight with practical advice in the notification",
  },
  {
    name: "Cycle and Risk alerts",
    free: "Daily notifications and personal reminders only",
    premium: "Optional cycle alerts and up to two Risk alerts per cycle",
  },
  {
    name: "Calendar notes",
    free: "Up to 3 notes in total. One-time reminders for ordinary calendar notes. PMS notes return in the app.",
    premium: "Unlimited notes and reminders that can repeat with her cycle",
  },
]);

export const FREE_FEATURES = Object.freeze([
  "Estimated cycle day and phase, daily headline and summary, and a Capacity score for planning",
  "Calendar estimates for the next period, PMS, ovulation and the fertile window",
  "Log a new period and adjust cycle length, period length and the PMS window",
  ...PLAN_COMPARISON.map(row => row.name + " — " + row.free),
]);

export const PREMIUM_FEATURES = Object.freeze([
  "Everything included in Free",
  ...PLAN_COMPARISON.map(row => row.name + " — " + row.premium),
]);

export const PRODUCT_FEATURES = Object.freeze([
  "Estimated cycle day and calendar with personal notes and reminders",
  "Interactive chart of five hormones and a full daily hormone explanation",
  "Adjustable cycle, period and PMS lengths with updated calendar estimates",
  "Free PMS support with six situations per active PMS day, explanations and editable notes (5.2.0)",
  "Premium scientific detail in “A closer look” on selected days",
  "Estimated PMS, ovulation and fertile windows",
  "Daily Brief and Risk Assessment",
  "Command Deck with practical Moves in PLAN, READ, BOND and SELF",
  "WHY explanations for each Move",
  "Searchable Science questions with links to sources",
  "Optional daily notifications and Cycle and Risk alerts",
]);

// Only pages whose substantive content changed in this release receive a new
// date. An unknown original publication date is not invented.
export const CONTENT_UPDATES = Object.freeze({
  "/": "2026-12-23",
  "/about": "2026-12-23",
  "/intelligence": "2026-12-23",
  "/pro": "2026-12-23",
  "/learn": "2026-12-19",
  "/learn/menstrual-cycle-phases-for-partners": "2026-12-23",
  "/learn/period-tracking-for-men": "2026-12-23",
  "/learn/luteal-phase-relationships": "2026-12-19",
  "/learn/support-partner-during-pms": "2026-12-23",
  "/learn/hormones-attraction-and-intimacy": "2026-12-19",
  "/learn/moodmap-vs-flo-for-partners": "2026-12-23",
  "/learn/best-period-tracking-apps-for-men": "2026-12-23",
  "/learn/moodmap-vs-duosync": "2026-12-23",
  "/learn/track-period-without-sharing-an-app": "2026-12-23",
  "/learn/fertile-window-explained": "2026-12-19",
  "/learn/understanding-her-hormones": "2026-12-23",
  "/learn/explain-pms-to-your-boyfriend": "2026-12-19",
  "/learn/help-without-asking": "2026-12-19",
  "/learn/cycle-app-for-my-boyfriend": "2026-12-23",
  "/support": "2026-12-23",
  "/privacy-policy": "2026-12-23",
  "/terms": "2026-12-18",
});

export const PUBLIC_PAGES = Object.freeze([
  { path: "/", title: PRODUCT.name, description: HOME_METADATA.description },
  { path: "/about", title: `About ${PRODUCT.name}`, description: "How MoodMap helps men track a partner’s cycle, understand daily hormone changes and remember what helps. See what’s free and how we write our guides." },
  { path: "/intelligence", title: "How MoodMap estimates her cycle", description: "See how her period date and cycle length shape the calendar, read the hormone chart and use the Capacity score to plan your evening." },
  { path: "/pro", title: "MoodMap Premium vs Free", description: "See what’s free in MoodMap, from cycle tracking to daily hormone explanations. Compare Premium guidance, notifications, reminders and Science access." },
  { path: "/learn", title: "Guides", description: "Fourteen guides for partners, from reading a hormone chart to sharing the mental load, explaining PMS and choosing a period tracker." },
  { path: "/learn/menstrual-cycle-phases-for-partners", title: "Menstrual cycle phases for partners", description: "Explore two ovarian phases, four commonly named stages and six MoodMap windows. Follow a 28-day example, compare hormone profiles and check 31 scientific references." },
  { path: "/learn/period-tracking-for-men", title: "Period Tracker for Men", description: "MoodMap is a free period tracker for men. See her estimated cycle day, read today’s full hormone explanation and get practical advice on your own phone." },
  { path: "/learn/luteal-phase-relationships", title: "The Luteal Phase in Relationships", description: "After ovulation, she may want to leave a party early and still want time with you. See how to check which part of the plan she wants to change." },
  { path: "/learn/support-partner-during-pms", title: "How to Support Your Girlfriend During PMS", description: "Try six PMS situations. See what to say to your girlfriend, what to do tonight and how to handle a difficult conversation without dismissing her concerns." },
  { path: "/learn/hormones-attraction-and-intimacy", title: "How Hormones Affect Attraction and Intimacy", description: "What studies say about desire around ovulation, why attraction and sex drive can differ, and what to do when she wants closeness without sex." },
  { path: "/learn/moodmap-vs-flo-for-partners", title: "MoodMap vs Flo for Partners", description: "Compare entering dates yourself with following her shared Flo calendar. Explore four ways to save a date when the restaurant sounds exhausting." },
  { path: "/learn/best-period-tracking-apps-for-men", title: "Best Period Tracker for Men? 4 Apps Compared", description: "Compare MoodMap, DuoSync, Flo for Partners and Clue Connect. See which apps give you a free calendar, daily guidance and reminders on your own phone." },
  { path: "/learn/moodmap-vs-duosync", title: "MoodMap vs DuoSync: Free Period Trackers for Men", description: "Compare two period trackers for men. See what’s free in MoodMap and DuoSync, explore five hormone curves and try three days of advice before her period." },
  { path: "/learn/track-period-without-sharing-an-app", title: "Can You Track Her Period Without Sharing an App?", description: "Agree on which dates to share, update the estimate if her period starts early and preview a lock screen reminder with the note text hidden." },
  { path: "/learn/fertile-window-explained", title: "The Fertile Window Explained for Partners", description: "Why MoodMap highlights seven days for a six-day fertile window. Compare estimates for 28- and 30-day cycles and see why the calendar can’t confirm ovulation." },
  { path: "/learn/understanding-her-hormones", title: "Understanding Female Hormones for Men", description: "Compare estrogen and progesterone on Day 8 and Day 21. See how researchers separate changes in energy from stress and why PMS can hit some women harder." },
  { path: "/learn/explain-pms-to-your-boyfriend", title: "How to Explain PMS to Your Boyfriend", description: "Explain why Tuesday can be rough when your period is due Friday. Choose a text asking him to listen, turn off the TV or handle dinner." },
  { path: "/learn/help-without-asking", title: "Why Do I Always Have to Ask Him for Help?", description: "Share the mental load of Tuesday dinner, from shopping to cleanup. See how he can set a separate reminder for the expected first day of your period." },
  { path: "/learn/cycle-app-for-my-boyfriend", title: "Is There an App to Help My Boyfriend Understand My Cycle?", description: "He can get a cycle calendar, daily hormone explanations and practical ideas for free. See what MoodMap sends him and what stays private." },
  { path: "/support", title: "Support", description: "Contact support and get help with Premium, billing, notifications and privacy." },
  { path: "/privacy-policy", title: "Privacy Policy", description: "Data processing and privacy choices." },
  { path: "/terms", title: "Terms", description: "App, subscription and website terms." },
]);

export function displayDate(iso) {
  if (!iso) return null;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
}
