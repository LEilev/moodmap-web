// App 5.2.0 · daily.pms.9 (Day 27 in the same 28/5/5 example as the guide).
// Reuse the tested Free reading and Move, including the entire free science text.
import sampleDays from "../learn/moodmap-vs-duosync/examples.json";

const sample = sampleDays.days.find(day => day.day === 27);

// English fjord54.json, profiles + details. The Brief quotes the opening and
// closing scene. Risk shows one of the two examples in the full reading.
export const dateNightReadings = [
  {
    label: "Risk",
    free: sample.risk,
    title: "One more round",
    excerpt: "She’s laughing again in the quiet booth. You suggest joining the loud table across the room.",
    emphasis: "The quiet might be why she’s laughing again.",
    caption: "Before you move, ask where she wants to finish her drink.",
  },
  {
    label: "Daily Brief",
    free: sample.brief,
    title: "The kitchen is quiet.",
    excerpt: "“I can barely keep my eyes open” and “Come kiss me” can both be true.",
    emphasis: "Try the slow dance with no music. Hold out your hand in the quiet kitchen. If she takes it, let her set the pace.",
    caption: "The full Brief explores how the day might feel for her and shows a moment you can make your own.",
  },
  {
    label: "Hormones",
    free: "As progesterone falls, the brain has to adjust to changes in one of its calming signals. If she's sensitive to that shift, ordinary sounds and everyday demands may feel harder to tolerate. She might want the TV off and you right beside her.",
    science: sample.hormones,
    title: "A closer look",
    excerpt: "GABA-A receptors at synapses deliver brief pulses of inhibition. Those outside synapses can sustain a background brake that’s especially sensitive to neurosteroids like allopregnanolone.",
    caption: "The full daily explanation is free. Premium adds a closer look at the science.",
  },
];

// One example per lane, not a daily quota. English cards/*/content/pms.json,
// primary cards *.pms.27.100. The other available Moves can vary by day.
export const dateNightMoves = [
  { ...sample.move, free: true },
  {
    lane: "READ",
    title: "She can be finished with the day and still want you.",
    action: "“Can we go to bed early? I’d love a few minutes alone with you before I fall asleep.” Take the invitation and the bedtime seriously.",
    why: [
      "You heard “alone with you” and started imagining a long night. She might be picturing ten very good minutes with you and the first full night of sleep she’s had all week.",
      "If she says she wants to make out and then go to sleep, you know exactly what she’s inviting you to share. And you know something else. Out of the last ten minutes she can keep her eyes open, she’d like to spend a few kissing you.",
      "“I’d love that. I’ll be right there.”",
      "This would be a particularly bad time to start one more episode.",
      "Come to bed while you’re both awake enough to enjoy it. When she says good night, let her sleep. In the morning, tell her which part of those ten minutes you woke up thinking about.",
      "“I’m going to bed early” on its own? Wish her a good night. The invitation in this story was the part she said out loud.",
    ],
  },
  {
    lane: "BOND",
    title: "Lower the volume. Keep the voltage.",
    action: "If she wants a gentler hug, ease up. Ask what would feel good and give her that kind of closeness with the same unmistakable interest.",
    why: [
      "She asks you to be careful because her chest is sore. Suddenly your arms are hanging at your sides and you’re standing three feet apart.",
      "She may have wanted a small change in how you held her. Think how good it could feel to say “a little easier” and get exactly the hug she wanted. Next time she’d like you to do something a little differently, she’s got a pretty good reason to speak up.",
      "Sometimes desire grows once you’re comfortable together. Sometimes a good hug is exactly what you both came for.",
    ],
  },
  {
    lane: "SELF",
    title: "How loud do you get when you’re excited?",
    action: "Next time you’re telling a good story, listen to your own voice for a second. If you’re giving a stadium performance to a woman two feet away, take it down a notch.",
    why: [
      "You may be halfway through the best part when she winces. It’s easy to hear “Could you talk a little quieter?” as “I’m tired of listening to you.” She might be asking because she wants to hear how it ends.",
      "Move closer if she makes room. Try telling the best line almost under your breath. See how good your timing is when the volume comes down.",
    ],
  },
];
