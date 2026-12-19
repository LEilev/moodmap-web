// Metadata and the offline card renderer use the same headline and asset name.
// The final line of each headline is the italic part of the wordmark style.
const artwork = {
  hug: "Two smiling figures hugging under a heart.",
  warmth: "A hot water bottle holding a heart.",
  chocolate: "A chocolate bar in a heart wrapper.",
  pms: "A cloud wearing headphones.",
  date: "Two figures sharing a candlelit dinner.",
  calendar: "A calendar with a check mark.",
  phones: "Two phones smiling at each other.",
  solo: "A phone with a heart in a message bubble.",
};

const cards = [
  ["/learn/understanding-her-hormones", "Cycle science", ["Her hormones", "and mood", "explained"], "pms", "#ede2f2"],
  ["/learn/explain-pms-to-your-boyfriend", "A guide for you", ["How to", "explain PMS", "to him"], "solo", "#fae0d4"],
  ["/learn/help-without-asking", "Sharing the mental load", ["Why do I", "have to ask", "every time?"], "calendar", "#e0ecdc"],
  ["/learn/cycle-app-for-my-boyfriend", "Choosing an app", ["A cycle app", "for my", "boyfriend?"], "phones", "#e0edf0"],

  ["/learn", "Guides for partners", ["The cycle,", "explained.", "For real life."], "hug", "#dcebd9"],
  ["/pro", "Compare plans", ["MoodMap", "Premium", "vs Free"], "warmth", "#f6dfd2"],
  ["/learn/menstrual-cycle-phases-for-partners", "Cycle basics", ["Menstrual", "cycle phases", "for partners"], "hug", "#f5dfd5"],
  ["/learn/period-tracking-for-men", "Getting started", ["Period", "Tracker", "for Men"], "chocolate", "#f7e2d6"],
  ["/learn/support-partner-during-pms", "Everyday support", ["How to", "support her", "during PMS"], "pms", "#f7d7d9"],
  ["/learn/hormones-attraction-and-intimacy", "Everyday support", ["Hormones,", "attraction", "and intimacy"], "date", "#f7e9c3"],
  ["/learn/luteal-phase-relationships", "Everyday support", ["The luteal", "phase", "in relationships"], "hug", "#ebe2f1"],
  ["/learn/fertile-window-explained", "Cycle basics", ["The fertile", "window", "explained"], "calendar", "#faeac6"],
  ["/learn/best-period-tracking-apps-for-men", "Choosing an app", ["Best period", "tracking apps", "for men"], "calendar", "#deebdc"],
  ["/learn/moodmap-vs-duosync", "Period trackers for men", ["MoodMap", "vs DuoSync", "What’s free?"], "hug", "#f4d6ca"],
  ["/learn/moodmap-vs-flo-for-partners", "Choosing an app", ["MoodMap", "vs Flo", "for Partners"], "phones", "#e0edf0"],
  ["/learn/track-period-without-sharing-an-app", "Privacy and setup", ["Can you track", "her period", "without sharing an app?"], "solo", "#eae3f3"],
];

export const SHARE_CARDS = Object.fromEntries(cards.map(([path, label, lines, art, tint]) => {
  const title = lines.join(" ");
  return [path, {
    src: `/og/share/${path.split("/").at(-1)}.jpg`,
    alt: `${title.startsWith("MoodMap") ? "" : "MoodMap — "}${title}${title.endsWith("?") || title.endsWith(".") ? "" : "."} ${artwork[art]}`,
    title, label, lines, art, tint,
  }];
}));
