import styles from "./PmsExamples.module.css";

// English excerpts from pmsActionCopy.en.situations, across several PMS days.
const examples = [
  {
    "place": "On the couch",
    "headline": "She turns down the TV. You start a video.",
    "advice": "Put your headphones on. You can still be her pillow.",
    "reason": "Some people get more sensitive to sound before a period. She may want less noise and just as much of you.",
    "note": "Keep headphones by the couch for quiet nights."
  },
  {
    "place": "In the bathroom",
    "headline": "“Go have a bath.” The tub is full of Lego.",
    "advice": "Remove the 416 obstacles to her relaxing. Put out a clean towel while you’re at it.",
    "reason": "If she’s worn out, even the job before the job can be too much. Clear the tub and the bath is hers for the taking.",
    "note": "I’ll get the toys out of the tub before I offer her a bath."
  },
  {
    "place": "On your phone",
    "headline": "Six paragraphs from her. One thumb from you.",
    "advice": "If you meant “I’ll come to the appointment. I’ll pick you up at nine,” give your thumb a second shift.",
    "reason": "She may be nervous about going and still unsure if you’re coming. Your little yellow hand could mean a lot of things.",
    "note": "I’ll spell out exactly what I’m saying yes to."
  },
  {
    "place": "Before dinner",
    "headline": "Your reservation is for nine. She’s yawning at six.",
    "advice": "See if they have an earlier table. “I’d love to take you out while we’re both awake.”",
    "reason": "She can be excited about a date and dread the late night. Moving the good part forward gives you both more of it.",
    "note": "Check for an early table when we plan a date."
  },
  {
    "place": "At the door",
    "headline": "“I can’t do that party tonight.”",
    "advice": "Before you write off the whole evening, ask “Would you be up for just the two of us?”",
    "reason": "An evening with you and an evening with you and thirty other people can sound like very different offers.",
    "note": "Have a quiet plan for two in mind."
  },
  {
    "place": "At the store",
    "headline": "“The pink ones” is an entire aisle.",
    "advice": "Picking up pads on the way home? Get a photo of her usual pack. Check the size too.",
    "reason": "The date is an estimate. If you’re already in the aisle, getting the right pack now beats a second trip later.",
    "note": "Check what’s left in the bathroom before I go shopping."
  }
];

export default function PmsExamples({ id }) {
  return (
    <section className={styles.demo} id={id} aria-labelledby="pms-title">
      <div className={styles.intro}>
        <span>Free in MoodMap 5.2.0 · PMS support</span>
        <h3 id="pms-title">What would you do?</h3>
        <p>Pick a situation to see what to try, why it might help and a note for next time.</p>
        <p>These six examples come from different days. MoodMap has <strong>60 PMS situations</strong> across ten days, with six for each day in your chosen PMS window.</p>
      </div>
      <div className={styles.list}>
        {examples.map(({ place, headline, advice, reason, note }, index) => (
          <details key={headline} open={index === 0}>
            <summary><span>{place}</span>{headline}</summary>
            <div className={styles.answer}>
              <p><strong>Try this</strong> {advice}</p>
              <p><strong>Why</strong> {reason}</p>
              <p><strong>Note for next PMS</strong> {note}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
