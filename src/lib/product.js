// Public product facts shared by pages, structured data and the public text mirrors.
// Update from a verified release. These summaries deliberately do not infer exact
// feature limits or subscription gates from older marketing copy.
export const PRODUCT = Object.freeze({
  brand: "MoodMap",
  name: "MoodMap: Relationship Timing",
  premiumName: "MoodMap Premium",
  siteUrl: "https://moodmap-app.com",
  appleAppId: "6746102626",
  bundleId: "com.eilev.moodmapnextgen",
  androidPackage: "com.eilev.moodmapnextgen",
  appStoreUrl: "https://apps.apple.com/app/id6746102626",
  playStoreUrl: "https://play.google.com/store/apps/details?id=com.eilev.moodmapnextgen",
  supportEmail: "support@moodmap-app.com",
  factsReviewedOn: "2026-12-13",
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
    "MoodMap is a period tracker for men. It explains how hormonal changes can affect a partner’s mood, energy and desire, then suggests one practical way to support her each day.",
  freeSummary:
    "MoodMap Free includes a calendar, today’s hormone explanation and one practical Move with its WHY in the app. You can also get a daily insight by notification.",
  premiumSummary:
    "MoodMap Premium adds a tip to the daily notification, all Command Deck Moves, the full Daily Brief and Risk Assessment, guidance for other days, the complete Science library and optional Cycle and Risk alerts.",
  purchaseSummary:
    "Free to download. Optional Premium subscription in the app. Your app store shows local prices and subscription terms before purchase.",
  webPurchaseSummary:
    "Where MoodMap offers website checkout, Stripe displays the price and subscription terms before payment. For web billing, cancellation, refund or access questions, contact MoodMap support.",
  purchaseInstructions:
    "Download MoodMap from the App Store or Google Play, then open the app to view Premium options.",
  settingsSummary:
    "In Settings, adjust cycle length, period length and the PMS window to match the pattern your partner shares with you.",
  modelScope:
    "MoodMap uses her period start date and usual cycle length to estimate her cycle day. It matches that day to typical hormone patterns in a natural menstrual cycle and explains how they can affect mood, energy and desire.",
  dailyGuidance:
    "The Daily Brief explains what she might be experiencing. The Risk Assessment flags a moment you could misread. The Command Deck gives you a Move to try and explains why it can help.",
  privacySummary:
    "You can use MoodMap on your own phone without a shared account or symptom diary. The Privacy Policy explains how MoodMap handles cycle data, analytics, purchases and support requests.",
});

// Homepage-specific discovery metadata. Keep the official app name unchanged.
export const HOME_METADATA = Object.freeze({
  title: "MoodMap – Menstrual Cycle App for Men",
  description: "MoodMap is a period tracker for men. Use estimated cycle timing to understand changes in her mood and energy and get one practical tip each day.",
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
    free: "One Move today, including its WHY",
    premium: "Every Move and WHY across PLAN, READ, BOND and SELF",
  },
  {
    name: "Brief and Risk",
    free: "The opening of today’s Brief and Risk Assessment",
    premium: "The full Brief and Risk Assessment",
  },
  {
    name: "Other days",
    free: "Browse dates and estimated phases",
    premium: "Read the full guidance for past and upcoming days",
  },
  {
    name: "Science",
    free: "Search, source links, 18 core answers and a daily selection when available",
    premium: "All 94 answers, with research findings and source links",
  },
  {
    name: "Daily notifications",
    free: "A daily insight, every day or on selected days",
    premium: "The same insight plus a practical tip",
  },
  {
    name: "Cycle and Risk alerts",
    free: "Daily notifications and personal reminders only",
    premium: "Optional cycle alerts and up to two Risk alerts per cycle",
  },
  {
    name: "Calendar notes",
    free: "Up to 3 saved notes and one-time reminders",
    premium: "Unlimited notes and reminders that can repeat next cycle or every cycle",
  },
]);

export const FREE_FEATURES = Object.freeze([
  "Cycle tracking, the calendar, the hormone chart and today’s full Hormones explanation",
  ...PLAN_COMPARISON.map(row => row.name + " — " + row.free),
]);

export const PREMIUM_FEATURES = Object.freeze([
  "Everything included in Free",
  ...PLAN_COMPARISON.map(row => row.name + " — " + row.premium),
]);

export const PRODUCT_FEATURES = Object.freeze([
  "Estimated cycle day and calendar with personal notes and reminders",
  "Hormone chart and daily Hormones explanations across six practical cycle windows",
  "Daily Brief and Risk Assessment",
  "Command Deck with practical Moves in PLAN, READ, BOND and SELF",
  "WHY explanations for each Move",
  "Searchable Science questions with links to sources",
  "Optional daily notifications and Cycle and Risk alerts",
  "Cycle, menstruation and PMS-window preferences",
]);

// Only pages whose substantive content changed in this release receive a new
// date. An unknown original publication date is not invented.
export const CONTENT_UPDATES = Object.freeze({
  "/": "2026-12-18",
  "/about": "2026-12-18",
  "/intelligence": "2026-12-18",
  "/pro": "2026-12-19",
  "/learn": "2026-12-19",
  "/learn/menstrual-cycle-phases-for-partners": "2026-12-19",
  "/learn/period-tracking-for-men": "2026-12-19",
  "/learn/luteal-phase-relationships": "2026-12-19",
  "/learn/support-partner-during-pms": "2026-12-19",
  "/learn/hormones-attraction-and-intimacy": "2026-12-19",
  "/learn/moodmap-vs-flo-for-partners": "2026-12-19",
  "/learn/best-period-tracking-apps-for-men": "2026-12-19",
  "/learn/track-period-without-sharing-an-app": "2026-12-19",
  "/learn/fertile-window-explained": "2026-12-19",
  "/learn/understanding-her-hormones": "2026-12-19",
  "/learn/explain-pms-to-your-boyfriend": "2026-12-19",
  "/learn/help-without-asking": "2026-12-19",
  "/learn/cycle-app-for-my-boyfriend": "2026-12-19",
  "/support": "2026-12-18",
  "/privacy-policy": "2026-12-18",
  "/terms": "2026-12-18",
});

export const PUBLIC_PAGES = Object.freeze([
  { path: "/", title: PRODUCT.name, description: HOME_METADATA.description },
  { path: "/about", title: "About MoodMap", description: "Why MoodMap exists, how it works and how we write our guides." },
  { path: "/intelligence", title: "How MoodMap estimates her cycle", description: "See how her period date and cycle length shape the calendar, read the hormone chart and use the Capacity score to plan your evening." },
  { path: "/pro", title: "MoodMap Premium vs Free", description: "Try three examples of daily notifications. Compare free and paid features, including Moves, alerts, Science and calendar reminders." },
  { path: "/learn", title: "Guides", description: "Thirteen guides for partners, from reading a hormone chart to sharing the mental load, explaining PMS and choosing a period tracker." },
  { path: "/learn/menstrual-cycle-phases-for-partners", title: "Menstrual cycle phases for partners", description: "Explore two ovarian phases, four commonly named stages and six MoodMap windows. Follow a 28-day example, compare hormone profiles and check 31 scientific references." },
  { path: "/learn/period-tracking-for-men", title: "Period Tracker for Men", description: "Enter the period start date and cycle length she shares. Compare daily notifications before her period, on Day 1 and on Day 8, and see what’s free." },
  { path: "/learn/luteal-phase-relationships", title: "The Luteal Phase in Relationships", description: "After ovulation, she may want to leave a party early and still want time with you. See how to check which part of the plan she wants to change." },
  { path: "/learn/support-partner-during-pms", title: "How to Support Your Girlfriend During PMS", description: "What to do when ordinary sounds bother her, how to answer when you forgot to call the landlord and how to restart a hard conversation after a break." },
  { path: "/learn/hormones-attraction-and-intimacy", title: "How Hormones Affect Attraction and Intimacy", description: "What studies say about desire around ovulation, why attraction and sex drive can differ, and what to do when she wants closeness without sex." },
  { path: "/learn/moodmap-vs-flo-for-partners", title: "MoodMap vs Flo for Partners", description: "Compare entering dates yourself with following her shared Flo calendar. Explore four ways to save a date when the restaurant sounds exhausting." },
  { path: "/learn/best-period-tracking-apps-for-men", title: "Best Period Tracking Apps for Men", description: "The MoodMap team compares setup, sharing and costs for MoodMap, Flo for Partners and Clue Connect. Try a free Day 1 Move and see when a phone reminder is enough." },
  { path: "/learn/track-period-without-sharing-an-app", title: "Can You Track Her Period Without Sharing an App?", description: "Agree on which dates to share, update the estimate if her period starts early and preview a lock screen reminder with the note text hidden." },
  { path: "/learn/fertile-window-explained", title: "The Fertile Window Explained for Partners", description: "Why MoodMap highlights seven days for a six-day fertile window. Compare estimates for 28- and 30-day cycles and see why the calendar can’t confirm ovulation." },
  { path: "/learn/understanding-her-hormones", title: "Understanding Female Hormones for Men", description: "Compare estrogen and progesterone on Day 8 and Day 21. See how researchers separate changes in energy from stress and why PMS can hit some women harder." },
  { path: "/learn/explain-pms-to-your-boyfriend", title: "How to Explain PMS to Your Boyfriend", description: "Explain why Tuesday can be rough when your period is due Friday. Choose a text asking him to listen, turn off the TV or handle dinner." },
  { path: "/learn/help-without-asking", title: "Why Do I Always Have to Ask Him for Help?", description: "Share the mental load of Tuesday dinner, from shopping to cleanup. See how he can set a separate reminder for the expected first day of your period." },
  { path: "/learn/cycle-app-for-my-boyfriend", title: "Is There an App to Help My Boyfriend Understand My Cycle?", description: "Compare a note he writes, a free daily insight and a Premium PMS alert. See what stays private and send him a setup guide without sharing cycle dates." },
  { path: "/support", title: "Support", description: "Contact support and get help with Premium, billing, notifications and privacy." },
  { path: "/privacy-policy", title: "Privacy Policy", description: "Data processing and privacy choices." },
  { path: "/terms", title: "Terms", description: "App, subscription and website terms." },
]);

export function displayDate(iso) {
  if (!iso) return null;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
}
