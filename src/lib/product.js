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
  founder: "Lars Eilev Skiaker",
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
    "MoodMap helps men understand their partner’s estimated menstrual cycle through daily hormone explanations, relationship context and practical guidance for support, communication and intimacy.",
  freeSummary:
    "MoodMap is free to download and includes daily cycle context and free guidance. Premium adds the fuller read and more ways to act on it.",
  premiumSummary:
    "Premium expands the Brief and Risk content, opens the complete Command Deck, and adds deeper insights and additional optional alerts.",
  purchaseSummary:
    "Free to download. Optional Premium subscription in the app. Your app store shows local prices and subscription terms before purchase.",
  webPurchaseSummary:
    "Where MoodMap offers website checkout, Stripe displays the price and subscription terms before payment. For web billing, cancellation, refund or access questions, contact MoodMap support.",
  purchaseInstructions:
    "Download MoodMap from the App Store or Google Play, then open the app to view Premium options.",
  settingsSummary:
    "Adjust cycle length, menstruation length and the PMS window in the app. Use the current options in Settings to match the information your partner chooses to share.",
  modelScope:
    "The model uses timing in a natural menstrual cycle. Hormonal contraception that suppresses ovulation, pregnancy, postpartum changes and irregular cycles can make that model a poor fit. Cycle dates cannot confirm ovulation or measure individual hormones.",
  boundaries:
    "MoodMap uses cycle estimates. It does not record a partner’s actual mood, measure hormones, provide medical advice, diagnose conditions, or support contraception or fertility planning. Her words, preferences and boundaries come first.",
  privacySummary:
    "No symptom diary is required. Product analytics, purchase handling and support data are described in the Privacy Policy; private guidance does not mean that no data is processed.",
});

// Homepage-specific discovery metadata. Keep the official app name unchanged.
export const HOME_METADATA = Object.freeze({
  title: "MoodMap – Menstrual Cycle App for Men",
  description: "MoodMap is a period tracker for men that turns estimated cycle timing into daily guidance for support, communication and intimacy. Free to download.",
});

export const COMMAND_DECK_LANES = Object.freeze([
  { name: "PLAN", title: "Make the day easier", description: "Practical plans and support matched to the day’s possible energy and load." },
  { name: "READ", title: "HOW TO SURVIVE", description: "Read the situation, avoid a likely misinterpretation and keep a small moment from escalating." },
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
    premium: "All 94 answers, with findings and limits of the evidence",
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
  "Today’s State with estimated cycle timing, Hormones, Daily Brief and Risk insights",
  "Detailed hormone explanations across six practical cycle windows",
  "Cycle Calendar",
  "Cycle Intelligence with modeled hormone context",
  "Risk Radar",
  "Command Deck: PLAN, READ, BOND and SELF",
  "WHY explanations",
  "Optional daily notifications and Cycle and Risk alerts",
  "Cycle, menstruation and PMS-window preferences",
]);

// Only pages whose substantive content changed in this release receive a new
// date. An unknown original publication date is not invented.
export const CONTENT_UPDATES = Object.freeze({
  "/": "2026-12-15",
  "/about": "2026-12-13",
  "/intelligence": "2026-11-10",
  "/pro": "2026-12-18",
  "/learn": "2026-12-18",
  "/learn/menstrual-cycle-phases-for-partners": "2026-12-17",
  "/learn/period-tracking-for-men": "2026-12-17",
  "/learn/cycle-aware-relationship-timing": "2026-11-10",
  "/learn/luteal-phase-relationships": "2026-11-10",
  "/learn/pms-relationship-timing": "2026-11-10",
  "/learn/menstrual-cycle-day-by-day-for-partners": "2026-11-10",
  "/learn/moodmap-glossary": "2026-11-10",
  "/learn/support-partner-during-pms": "2026-12-18",
  "/learn/hormones-attraction-and-intimacy": "2026-12-18",
  "/learn/moodmap-vs-flo-for-partners": "2026-12-18",
  "/learn/best-period-tracking-apps-for-men": "2026-12-18",
  "/learn/track-period-without-sharing-an-app": "2026-12-18",
  "/learn/fertile-window-explained": "2026-11-10",
  "/learn/why-moodmap": "2026-11-10",
  "/support": "2026-12-14",
  "/privacy-policy": "2026-11-22",
  "/terms": "2026-12-14",
});

export const PUBLIC_PAGES = Object.freeze([
  { path: "/", title: PRODUCT.name, description: HOME_METADATA.description },
  { path: "/about", title: "About MoodMap", description: "The independent maker, official app identity and product facts." },
  { path: "/intelligence", title: "Cycle Intelligence", description: "How modeled biology becomes possible context, and where the model fits." },
  { path: "/pro", title: "Premium", description: "Compare Free and Premium notifications for her period, ovulation and PMS. Explore four example Moves and compare Brief, Risk, Science, alerts and calendar reminders." },
  { path: "/learn", title: "Guides", description: "Menstrual cycle guides for partners covering cycle phases, period tracking for men, PMS support, relationship timing and how MoodMap works." },
  { path: "/learn/menstrual-cycle-phases-for-partners", title: "Menstrual cycle phases for partners", description: "Two main ovarian phases, four commonly named stages and six practical cycle windows. Explore partner advice, illustrated hormone profiles and 31 scientific references." },
  { path: "/learn/cycle-aware-relationship-timing", title: "Cycle-aware relationship timing", description: "Using cycle context for support, conversations and intimacy." },
  { path: "/learn/menstrual-cycle-day-by-day-for-partners", title: "A 28-day cycle overview for partners", description: "An illustrative cycle grouped into six windows, not a prediction for each day." },
  { path: "/learn/period-tracking-for-men", title: "Period Tracker for Men", description: "Use MoodMap on your phone without a linked partner account. See daily examples, setup and seven scientific references. Free includes today’s Hormones and one Move. Premium adds the full Brief and Risk, all Moves, past and upcoming daily guidance and optional Cycle and Risk alerts." },
  { path: "/learn/luteal-phase-relationships", title: "Luteal phase relationships", description: "Load, communication and connection after ovulation." },
  { path: "/learn/pms-relationship-timing", title: "PMS relationship timing", description: "Timing conversations and reducing unnecessary pressure before a period." },
  { path: "/learn/support-partner-during-pms", title: "How to Support Your Girlfriend During PMS", description: "What to say, how to offer practical help and when symptoms deserve professional attention." },
  { path: "/learn/hormones-attraction-and-intimacy", title: "How Hormones Affect Attraction and Intimacy", description: "What the evidence says about sexual desire, attraction and closeness, with examples for partners." },
  { path: "/learn/moodmap-vs-flo-for-partners", title: "MoodMap vs Flo for Partners", description: "Compare independent date entry with a linked cycle calendar, including free and paid features." },
  { path: "/learn/best-period-tracking-apps-for-men", title: "Best Period Tracking Apps for Men", description: "A comparison of MoodMap, Flo for Partners, Clue Connect and simple reminders by the MoodMap team." },
  { path: "/learn/track-period-without-sharing-an-app", title: "Can You Track Your Partner’s Cycle Without Sharing an App?", description: "Agree on what to share, keep estimates current and review lock screen privacy." },
  { path: "/learn/fertile-window-explained", title: "Fertile window explained for partners", description: "Ovulation context and the limits of calendar estimates." },
  { path: "/learn/why-moodmap", title: "Why MoodMap", description: "Daily context and four distinct kinds of practical guidance." },
  { path: "/learn/moodmap-glossary", title: "MoodMap glossary", description: "Brief, Command Deck, Risk Radar, Cycle Intelligence and other product terms." },
  { path: "/support", title: "Support", description: "App, subscription and privacy support." },
  { path: "/privacy-policy", title: "Privacy Policy", description: "Data processing and privacy choices." },
  { path: "/terms", title: "Terms", description: "App, subscription and website terms." },
]);

export function displayDate(iso) {
  if (!iso) return null;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
}
