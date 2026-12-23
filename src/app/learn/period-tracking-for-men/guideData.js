// Guide 2 R4: discovery intent, article metadata and the visible bibliography.
export const SLUG = "/learn/period-tracking-for-men";
export const TITLE = "Period Tracker for Men";
export const SEO_TITLE = "Free Period Tracker for Men";
export const DESCRIPTION = "Track her cycle on your phone with one date she shares. Get one free Move every day and see why it helps. She doesn’t need the app.";
export const READING_TIME = "6 min read";

export const REFERENCES = [
  { number: 1, author: "Itani et al. (2022).", title: "Primary Dysmenorrhea: Pathophysiology, Diagnosis, and Treatment Updates. Korean Journal of Family Medicine.", url: "https://pubmed.ncbi.nlm.nih.gov/35320895/" },
  { number: 2, author: "Roney & Simmons (2013).", title: "Hormonal predictors of sexual motivation in natural menstrual cycles. Hormones and Behavior.", url: "https://pubmed.ncbi.nlm.nih.gov/23601091/" },
  { number: 3, author: "Makhanova et al. (2025).", title: "Women's affiliation across the menstrual cycle: Cycle phase variation and associations with progesterone and estradiol. Hormones and Behavior.", url: "https://pubmed.ncbi.nlm.nih.gov/40022805/" },
  { number: 4, author: "Schmalenberger et al. (2021).", title: "How to study the menstrual cycle: Practical tools and recommendations. Psychoneuroendocrinology.", url: "https://pubmed.ncbi.nlm.nih.gov/33113391/" },
  { number: 5, author: "Bull et al. (2019).", title: "Real-world menstrual cycle characteristics of more than 600,000 menstrual cycles. npj Digital Medicine.", url: "https://pubmed.ncbi.nlm.nih.gov/31482137/" },
  { number: 6, author: "Johnson et al. (2018).", title: "Can apps and calendar methods predict ovulation with accuracy? Current Medical Research and Opinion.", url: "https://pubmed.ncbi.nlm.nih.gov/29749274/" },
  { number: 7, author: "Tucker et al. (2025).", title: "The Effect of the Menstrual Cycle on Energy Intake: A Systematic Review and Meta-analysis. Nutrition Reviews.", url: "https://pubmed.ncbi.nlm.nih.gov/39008822/" },
];

// The same answer text is used in the visible FAQ and the JSON-LD.
export const FAQ = [
  { q: "Is there a period tracker for husbands and boyfriends?", a: "Yes. MoodMap is a free period tracker for men that uses dates a partner chooses to share to estimate her cycle and offers one practical Move with an explanation every day. She doesn’t need the app or an account. You use MoodMap on your own phone." },
  { q: "Can I get practical advice for free?", a: "Yes. Open Today for one complete Move and its WHY every day. The free daily notification includes an insight. Premium adds a practical tip to that notification. Choose a time to receive it every day or on key days MoodMap selects." },
  { q: "Can I get reminders on specific days?", a: "Yes. Save “Pick up the overnight pads” and choose a date and time. You can save up to three notes in total for free. Ordinary calendar notes can have a one-time reminder. A free PMS note returns once in the app. Premium lets you repeat a reminder next cycle or every cycle." },
  { q: "Does my girlfriend need to download MoodMap?", a: "No. You use MoodMap on your phone. She can keep her own tracker or skip the apps entirely." },
  { q: "Do I need to update the app every day?", a: "No. Update the start date when her next period begins. Neither of you needs to keep a daily symptom diary." },
  { q: "What do I get with MoodMap for free?", a: "Use the full calendar and adjust cycle length, bleeding days and the PMS window. Check her estimated day and phase, explore five hormone curves and read today’s full explanation. Use Capacity to plan your evening. In version 5.2.0 and later, you can explore six situations per day in the PMS window. You can preview the Daily Brief and Risk Assessment and get a daily Move with its full WHY. Set a time for your daily notification. Save up to three notes. You can add a one-time reminder to an ordinary calendar note. A PMS note counts toward your three notes and can return once in the app. Adding a phone alert to it requires Premium. Search 94 Science questions, open the original sources and read 18 core answers plus the daily pick when available." },
  { q: "How does MoodMap compare with a menstrual cycle mood chart for men?", a: "A mood chart records how someone felt. MoodMap explains how hormonal changes can affect her mood and energy today and gives you a Move to try. She’s laughing again but still has cramps? Keep the jokes coming and the heating pad close." },
  { q: "Can a period tracker help me understand my wife’s hormones?", a: "Yes. The free chart shows how hormone levels typically change across a cycle. Open Hormones for a full explanation of today’s pattern. Read how hormones can affect her mood and energy.", link: { text: "how hormones can affect her mood and energy", href: "/learn/understanding-her-hormones" } },
  { q: "Can I use MoodMap to understand PMS?", a: "Yes. You can adjust the PMS window to match the pattern she describes. For ideas on what to say and do, see our guide to supporting your partner during PMS.", link: { text: "supporting your partner during PMS", href: "/learn/support-partner-during-pms" } },
  { q: "How do I use MoodMap with irregular cycles?", a: "Update day one whenever her period starts. MoodMap refreshes the calendar and your alerts. When cycle length varies, treat future dates as a rough guide. [5, 6]" },
  { q: "How can MoodMap help with intimacy?", a: "BOND gives you ways to flirt and build closeness. After a night you both loved, tell her over breakfast what you’re still smiling about." },
  { q: "Is MoodMap available for Android and iPhone?", a: "Yes. MoodMap is available through Google Play and the Apple App Store." },
  { q: "What should we use for contraception or fertility planning?", a: "Use MoodMap’s estimates for everyday relationship guidance. To prevent pregnancy, use a reliable contraceptive method. A healthcare professional can help you choose a method or plan for pregnancy." },
];

// The first four items on each plan are shown before the expandable comparison.
export const FREE_FEATURES = [
  "Estimated cycle day and window, plus a Capacity score for planning.",
  "One complete Move each day and the full WHY behind it.",
  "Hormones — today’s full explanation and five estimated hormone patterns on one interactive chart.",
  "Previews of today’s Daily Brief and Risk Assessment.",
  "Calendar estimates for her next period, PMS, ovulation and fertile window. Adjust cycle length, bleeding days and PMS window.",
  "A daily notification with a cycle insight at your chosen time, every day or on days MoodMap selects.",
  "Eight PMS topics. In version 5.2.0 and later, explore six situations per day in the PMS window.",
  "Up to three saved notes in total. Ordinary calendar notes can have a one-time reminder.",
  "Search all 94 Science questions, open source links and read 18 core answers. A daily selection is free when available and may overlap with those 18.",
];

export const PREMIUM_FEATURES = [
  "Full guidance for past and upcoming days.",
  "Every Move and WHY across PLAN, READ, BOND and SELF.",
  "“A closer look” on selected days in version 5.2.0 and later.",
  "The full Daily Brief and Risk Assessment.",
  "Optional Cycle and Risk alerts.",
  "A practical tip in the daily notification.",
  "Unlimited notes and reminders that can repeat or follow her cycle.",
  "Optional phone alerts for PMS notes. Save a note directly from selected Moves in Today in version 5.2.0 and later.",
  "All 94 answers in Science.",
];
