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
  "/pro": "2026-12-18",
  "/learn": "2026-12-18",
  "/learn/menstrual-cycle-phases-for-partners": "2026-12-18",
  "/learn/period-tracking-for-men": "2026-12-18",
  "/learn/luteal-phase-relationships": "2026-12-18",
  "/learn/support-partner-during-pms": "2026-12-18",
  "/learn/hormones-attraction-and-intimacy": "2026-12-18",
  "/learn/moodmap-vs-flo-for-partners": "2026-12-18",
  "/learn/best-period-tracking-apps-for-men": "2026-12-18",
  "/learn/track-period-without-sharing-an-app": "2026-12-18",
  "/learn/fertile-window-explained": "2026-12-18",
  "/learn/understanding-her-hormones": "2026-12-18",
  "/learn/explain-pms-to-your-boyfriend": "2026-12-18",
  "/learn/help-without-asking": "2026-12-18",
  "/learn/cycle-app-for-my-boyfriend": "2026-12-18",
  "/support": "2026-12-18",
  "/privacy-policy": "2026-12-18",
  "/terms": "2026-12-18",
});

export const PUBLIC_PAGES = Object.freeze([
  { path: "/", title: PRODUCT.name, description: HOME_METADATA.description },
  { path: "/about", title: "About MoodMap", description: "Why MoodMap exists, how it works and how we write our guides." },
  { path: "/intelligence", title: "How MoodMap estimates her cycle", description: "See how her period date and cycle length shape the calendar, read the hormone chart and use the Capacity score to plan your evening." },
  { path: "/pro", title: "MoodMap Premium vs Free", description: "Try three examples of daily notifications. Compare free and paid features, including Moves, alerts, Science and calendar reminders." },
  { path: "/learn", title: "Guides", description: "Guides for both partners on cycle phases, PMS, hormones, sharing the mental load and choosing an app." },
  { path: "/learn/menstrual-cycle-phases-for-partners", title: "Menstrual cycle phases for partners", description: "Two main ovarian phases, four commonly named stages and six practical cycle windows. Explore partner advice, illustrated hormone profiles and 31 scientific references." },
  { path: "/learn/period-tracking-for-men", title: "Period Tracker for Men", description: "Set up MoodMap on your phone with her period start date and usual cycle length. See daily tips, reminder options and what you get for free." },
  { path: "/learn/luteal-phase-relationships", title: "The Luteal Phase in Relationships", description: "How energy and the need for closeness can change after ovulation." },
  { path: "/learn/support-partner-during-pms", title: "How to Support Your Girlfriend During PMS", description: "What to say, how to offer practical help, when to pause a difficult conversation and how to pick it up again." },
  { path: "/learn/hormones-attraction-and-intimacy", title: "How Hormones Affect Attraction and Intimacy", description: "What the evidence says about sexual desire, attraction and closeness, with examples for partners." },
  { path: "/learn/moodmap-vs-flo-for-partners", title: "MoodMap vs Flo for Partners", description: "Compare independent date entry with a linked cycle calendar, including free and paid features." },
  { path: "/learn/best-period-tracking-apps-for-men", title: "Best Period Tracking Apps for Men", description: "A comparison of MoodMap, Flo for Partners, Clue Connect and simple reminders by the MoodMap team." },
  { path: "/learn/track-period-without-sharing-an-app", title: "Can You Track Her Period Without Sharing an App?", description: "Agree on what to share, keep estimates current and review lock screen privacy." },
  { path: "/learn/fertile-window-explained", title: "The Fertile Window Explained for Partners", description: "How ovulation timing shapes the fertile window and what the dates on the calendar mean." },
  { path: "/learn/understanding-her-hormones", title: "Understanding Female Hormones for Men", description: "How estrogen and progesterone can affect mood, sleep and energy. See what that can mean for your plans." },
  { path: "/learn/explain-pms-to-your-boyfriend", title: "How to Explain PMS to Your Boyfriend", description: "Explain when PMS starts, what helps and how to talk when he blames your period. Choose a message to send him." },
  { path: "/learn/help-without-asking", title: "Why Do I Always Have to Ask Him for Help?", description: "How to talk about the mental load, agree on one task and ask for help on your period without repeating the plan every month." },
  { path: "/learn/cycle-app-for-my-boyfriend", title: "Is There an App to Help My Boyfriend Understand My Cycle?", description: "See what reminders he gets on his phone, what you can keep private and how to send him a setup guide." },
  { path: "/support", title: "Support", description: "Contact support and get help with Premium, billing, notifications and privacy." },
  { path: "/privacy-policy", title: "Privacy Policy", description: "Data processing and privacy choices." },
  { path: "/terms", title: "Terms", description: "App, subscription and website terms." },
]);

export function displayDate(iso) {
  if (!iso) return null;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
}
