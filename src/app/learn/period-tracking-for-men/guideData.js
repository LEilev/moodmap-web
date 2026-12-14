// Guide 2 R3: discovery intent, article metadata and the visible bibliography.
export const SLUG = "/learn/period-tracking-for-men";
export const TITLE = "Period Tracker for Men";
export const SEO_TITLE = "Period Tracker for Men – Boyfriends & Husbands";
export const DESCRIPTION = "Track your partner’s cycle with MoodMap, a period tracker for men with daily hormone explanations, cycle insights and practical relationship guidance.";
export const READING_TIME = "9 min read";

export const REFERENCES = [
  { number: 1, author: "Itani et al. (2022).", title: "Primary Dysmenorrhea: Pathophysiology, Diagnosis, and Treatment Updates. Korean Journal of Family Medicine.", url: "https://pubmed.ncbi.nlm.nih.gov/35320895/" },
  { number: 2, author: "Roney & Simmons (2013).", title: "Hormonal predictors of sexual motivation in natural menstrual cycles. Hormones and Behavior.", url: "https://pubmed.ncbi.nlm.nih.gov/23601091/" },
  { number: 3, author: "Makhanova et al. (2025).", title: "Women's affiliation across the menstrual cycle: Cycle phase variation and associations with progesterone and estradiol. Hormones and Behavior.", url: "https://pubmed.ncbi.nlm.nih.gov/40022805/" },
  { number: 4, author: "Schmalenberger et al. (2021).", title: "How to study the menstrual cycle: Practical tools and recommendations. Psychoneuroendocrinology.", url: "https://pubmed.ncbi.nlm.nih.gov/33113391/" },
  { number: 5, author: "Bull et al. (2019).", title: "Real-world menstrual cycle characteristics of more than 600,000 menstrual cycles. npj Digital Medicine.", url: "https://pubmed.ncbi.nlm.nih.gov/31482137/" },
  { number: 6, author: "Johnson et al. (2018).", title: "Can apps and calendar methods predict ovulation with accuracy? Current Medical Research and Opinion.", url: "https://pubmed.ncbi.nlm.nih.gov/29749274/" },
];

// The same answer text is used in the visible FAQ and the JSON-LD.
export const FAQ = [
  { q: "Is there a period tracker specifically designed for men?", a: "Yes. MoodMap is a menstrual cycle tracker designed for men, boyfriends and husbands. It combines estimated cycle timing with daily hormone explanations and practical relationship guidance." },
  { q: "Can men use a period tracking app?", a: "Yes. Men can use a partner-focused period tracker to follow cycle dates shared by their partner and explore the associated biological context." },
  { q: "Does my girlfriend need to download MoodMap?", a: "No. MoodMap can be used independently on your phone without requiring a linked partner account." },
  { q: "Do I need to update the app every day?", a: "No. Enter her period-start date, review her usual cycle settings and update the date when a new period begins. Daily symptom logging is not required." },
  { q: "Is MoodMap a menstrual cycle mood chart for men?", a: "MoodMap goes beyond a fixed mood chart by explaining modeled cycle biology and its possible relationship to emotions, energy, motivation and behavior. It does not assign a guaranteed mood to each day. Learn more in the 28-day cycle overview for partners.", link: { text: "28-day cycle overview for partners", href: "/learn/menstrual-cycle-day-by-day-for-partners" } },
  { q: "Can a period tracker help me understand my wife’s hormones?", a: "A research-informed cycle tracker can explain expected hormonal patterns throughout the menstrual cycle. MoodMap presents those patterns through daily explanations and Cycle Intelligence. These explanations describe modeled biology rather than measured individual hormone concentrations." },
  { q: "Can I use MoodMap to understand PMS?", a: "Yes. MoodMap includes a configurable PMS window, biological explanations and practical relationship guidance for the premenstrual period. Explore our guide to supporting your partner during PMS.", link: { text: "supporting your partner during PMS", href: "/learn/support-partner-during-pms" } },
  { q: "Does MoodMap work with irregular cycles?", a: "MoodMap offers adjustable cycle settings, but calendar-based estimates become less reliable when cycle length and ovulation timing vary substantially. [5, 6]" },
  { q: "Can MoodMap tell me when my partner wants sex?", a: "No. MoodMap’s BOND guidance explores romance, flirting and intimacy, but individual sexual desire cannot be determined from a calendar estimate." },
  { q: "Is MoodMap available for Android and iPhone?", a: "Yes. MoodMap is available through Google Play and the Apple App Store." },
  { q: "Can I use MoodMap for contraception or fertility planning?", a: "No. MoodMap is designed for cycle education and relationship guidance, not contraception or fertility planning." },
];

export const WINDOWS = [
  { name: "Menstruation", tone: "rose", biology: "Menstrual bleeding and low ovarian hormones" },
  { name: "Follicular", tone: "green", biology: "Follicle development and rising estradiol" },
  { name: "Ovulation", tone: "amber", biology: "The LH surge and egg release" },
  { name: "Post-Ovulation", tone: "blue", biology: "The transition toward increasing progesterone" },
  { name: "Luteal", tone: "violet", biology: "Elevated progesterone and a secondary estradiol rise" },
  { name: "PMS", tone: "rose", biology: "Late-cycle hormonal decline and possible premenstrual symptoms" },
];

export const SELECTION_CRITERIA = [
  ["Adjustable cycle settings", "Not every woman has a 28-day cycle."],
  ["A clear cycle calendar", "Makes it easier to understand estimated timing and look ahead."],
  ["Hormone explanations", "Helps you understand the biology behind the dates."],
  ["Daily relationship guidance", "Turns cycle knowledge into practical ideas."],
  ["Optional notifications", "Reduces the need to remember upcoming cycle transitions."],
  ["Independent use", "Allows you to follow the cycle without requiring your partner to maintain another app."],
  ["Privacy and transparency", "Helps you make an informed decision about sharing cycle information."],
  ["Clear pricing", "Lets you understand what is free and what requires a subscription."],
];

export const COMPARISON = [
  ["Estimated period dates", "Estimated period dates and cycle context"],
  ["Cycle day and phase", "Daily biological explanations"],
  ["Upcoming cycle transitions", "Cycle Calendar and optional notifications"],
  ["Date-based information", "Hormones, Daily Brief and Risk Radar"],
  ["Calendar overview", "Cycle Intelligence and the Command Deck"],
];

// Educational arithmetic only; no cycle-length assumption or phase prediction.
export function cycleDayFromElapsed(elapsed) {
  if (!Number.isInteger(elapsed) || elapsed < 0) throw new RangeError("Elapsed days must be a non-negative integer.");
  return elapsed + 1;
}
