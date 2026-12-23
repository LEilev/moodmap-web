import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { ArrowRight, Bell, CloudMoon, NotebookPen } from "lucide-react";
import PmsChoice from "./PmsChoice";
import StoreButtons from "./StoreButtons";
import styles from "./PmsExamples.module.css";

// English excerpts from pmsActionCopy.en.situations across several PMS days.
// Each illustration is the corresponding PmsSceneArt drawing.
const examples = [
  {
    "label": "Too much noise",
    "art": "audio",
    "place": "On the couch",
    "headline": "She turns down the TV. You start a video.",
    "advice": "Put your headphones on. You can still be her pillow.",
    "reason": "Some people get more sensitive to sound before a period. She may want less noise and just as much of you.",
    "note": "Keep headphones by the couch for quiet nights."
  },
  {
    "label": "Bath time",
    "art": "bath",
    "place": "In the bathroom",
    "headline": "“Go have a bath.” The tub is full of Lego.",
    "advice": "Remove the 416 obstacles to her relaxing. Put out a clean towel while you’re at it.",
    "reason": "If she’s worn out, even the job before the job can be too much. Clear the tub and the bath is hers for the taking.",
    "note": "I’ll get the toys out of the tub before I offer her a bath."
  },
  {
    "label": "Broken promise",
    "art": "phone",
    "place": "In the kitchen",
    "headline": "You brought roses. The tap still leaks.",
    "advice": "Put the roses in water. Call the plumber you said you’d call on Monday.",
    "reason": "She can love the flowers and still be fed up with asking. A booking gives her one less thing to chase when she’s worn out.",
    "note": "Make the call I promised and tell her when they’re coming."
  },
  {
    "label": "Late dinner",
    "art": "food",
    "place": "Before dinner",
    "headline": "Your reservation is for nine. She’s yawning at six.",
    "advice": "See if they have an earlier table. “I’d love to take you out while we’re both awake.”",
    "reason": "She can be excited about a date and dread the late night. Moving the good part forward gives you both more of it.",
    "note": "Check for an early table when we plan a date."
  },
  {
    "label": "Party plans",
    "art": "heart",
    "place": "At the door",
    "headline": "“I can’t do that party tonight.”",
    "advice": "Before you write off the whole evening, ask “Would you be up for just the two of us?”",
    "reason": "An evening with you and an evening with you and thirty other people can sound like very different offers.",
    "note": "Have a quiet plan for two in mind."
  },
  {
    "label": "Buying pads",
    "art": "bag",
    "place": "At the store",
    "headline": "“The pink ones” is an entire aisle.",
    "advice": "Picking up pads on the way home? Get a photo of her usual pack. Check the size too.",
    "reason": "The date is an estimate. If you’re already in the aisle, getting the right pack now beats a second trip later.",
    "note": "Check what’s left in the bathroom before I go shopping."
  }
];

// A keeps the earlier example. Both app scenes use the same phone drawing.
// B is the server default. One radio controls both the card and the later note.
const longText = {
  "label": "Long text",
  "art": "phone",
  "place": "On your phone",
  "headline": "Six paragraphs from her. One thumb from you.",
  "advice": "If you meant “I’ll come to the appointment. I’ll pick you up at nine,” give your thumb a second shift.",
  "reason": "She may be nervous about going and still unsure if you’re coming. Your little yellow hand could mean a lot of things.",
  "note": "I’ll spell out exactly what I’m saying yes to."
};

function SceneText({ scene, field }) {
  if (scene.art !== longText.art) return scene[field];
  return (
    <>
      <span className={styles.promise}>{scene[field]}</span>
      <span className={styles.longText}>{longText[field]}</span>
    </>
  );
}

// Inline only the six checked-in drawings at build time so their parts can move
// independently. The paths come from the static examples above, never user input.
function SceneArt({ art }) {
  const svg = readFileSync(join(process.cwd(), "public/pms", art + ".svg"), "utf8");
  return <span className={styles.art} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}

export default function PmsExamples({ id, path }) {
  return (
    <section className={styles.demo} id={id} aria-labelledby="pms-title">
      <div className={styles.heading}>
        <h2 id="pms-title">What’s happening tonight?</h2>
        <span><CloudMoon size={18} aria-hidden="true" /> PMS support</span>
      </div>
      <fieldset className={styles.picker}>
        <legend className="sr-only">Choose a PMS situation</legend>
        <div className={styles.options} data-mm-exposure="guide-examples">
          {examples.map((scene, index) => (
            <PmsChoice key={scene.art} art={scene.art} initial={index === 0} icon={<SceneArt art={scene.art} />}>
              <SceneText scene={scene} field="label" />
            </PmsChoice>
          ))}
        </div>
        <div className={styles.scenes} aria-live="polite">
          {examples.map((scene, index) => (
            <div key={scene.art} id={`pms-scene-${scene.art}`} className={styles.scene} data-scene={scene.art}>
              <div className={styles.line}>
                <span className={styles.eyebrow}><SceneText scene={scene} field="place" /></span>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")} / 06</span>
              </div>
              <h3><SceneText scene={scene} field="headline" /></h3>
              <div className={styles.tip}>
                <span className={styles.eyebrow}>Try this</span>
                <p><SceneText scene={scene} field="advice" /></p>
              </div>
              <p className={styles.why}><strong>Why it helps</strong> <SceneText scene={scene} field="reason" /></p>
              <details className={styles.details}>
                <summary><NotebookPen size={17} aria-hidden="true" /> Note for next PMS</summary>
                <p>“<SceneText scene={scene} field="note" />”</p>
                <p className={styles.small}>Free brings your saved note back in the app at the start of the next estimated PMS window. Premium adds an optional phone alert. <a href="#timing">How reminders work</a></p>
              </details>
              {scene.art === "food" && (
                <Link className={styles.dateNight} href="/pro#date-night" data-mm-placement="guide-examples" data-mm-context={path}>
                  Plan tomorrow’s date with Premium <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </div>
          ))}
        </div>
      </fieldset>
      <div className={styles.download}>
        <div><strong>Free in MoodMap</strong><p>Six situations every PMS day. <span>Plus your daily Move.</span></p></div>
        <StoreButtons compact placement="guide-examples" context={path} />
      </div>
      <p className={styles.caption}>These six examples come from different days.</p>
    </section>
  );
}

export function PmsMemory() {
  return (
    <div className={styles.memory} id="pms-tracker">
      <div className={styles.eyebrow}><CloudMoon size={18} aria-hidden="true" /> Free · Remember for next PMS</div>
      <h3 className={styles.recall}>
        {examples.map(scene => <span key={scene.art} data-scene={scene.art}>“<SceneText scene={scene} field="note" />”</span>)}
      </h3>
      <p>Save it in MoodMap. Your note can show up in the app when the next estimated PMS window starts.</p>
      <div className={styles.alert} data-mm-exposure="guide-reminders">
        <strong><Bell size={17} aria-hidden="true" /> Want a reminder on your phone?</strong>
        <p>With Premium, you can set a phone alert for that PMS note.</p>
        <a href="/pro#pms-support" data-mm-placement="guide-reminders">Compare PMS reminders <ArrowRight size={17} aria-hidden="true" /></a>
      </div>
      <details className={styles.details}>
        <summary>How do I save a PMS note?</summary>
        <p>In the app, tap “Remember for next PMS” on a situation. Edit the note, check the date and save it. On Free, it can come back once in the app and counts toward your three saved notes. Ordinary calendar notes can have a one-time phone reminder for free.</p>
      </details>
    </div>
  );
}
