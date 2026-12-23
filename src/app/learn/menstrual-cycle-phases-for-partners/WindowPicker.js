import Image from "next/image";
import {
  ArrowDown, Droplet, Sprout, Sun, Sunset, Moon, CloudMoon,
  Coffee, Flower2, Sparkles, HeartHandshake, MoonStar, CloudLightning,
} from "lucide-react";
import ui from "./WindowPicker.module.css";

// Today headlines and subtitles from the English app for a 28/5/5 example.
// Each idea is written for the guide, not a promise of a particular free Move.
const choices = [
  {
    id: "menstruation", name: "Period", Icon: Droplet, Gesture: Coffee, ink: "#a73922",
    day: 1, title: "Day One. Better Mood. Worse Pain?",
    subtitle: "As bleeding begins, PMS may ease just as cramps or menstrual headaches arrive.",
    tip: "If heat helps, find the heating pad and plug it in before you sit down.",
  },
  {
    id: "follicular", name: "Follicular", Icon: Sprout, Gesture: Flower2, ink: "#38613a",
    day: 6, title: "She's Getting Her Day Back",
    subtitle: "As cramps ease, “Do I feel up to it?” can turn into “What time?”",
    tip: "She mentioned getting out again? “The night market opens at six. Want to grab dinner there?”",
  },
  {
    id: "ovulation", name: "Ovulation", Icon: Sun, Gesture: Sparkles, ink: "#965401",
    day: 14, title: "More Than Good Company",
    subtitle: "She may want more company, more flirting, and more of you.",
    tip: "She’s holding your gaze across the table. Put your phone down and flirt back.",
  },
  {
    id: "post-ovulation", name: "Post-ovulation", Icon: Sunset, Gesture: HeartHandshake, ink: "#255568",
    day: 16, title: "Progesterone’s Other Job Is in Her Brain",
    subtitle: "Her body can turn it into a calming chemical. She can still be wild about you.",
    tip: "Had a great night together? Tell her what you’re still smiling about over breakfast.",
  },
  {
    id: "luteal", name: "Luteal", Icon: Moon, Gesture: MoonStar, ink: "#614272",
    day: 19, title: "Can Holding Your Hand Calm Her Brain?",
    subtitle: "Under stress, her brain may respond differently to your hand than to a stranger’s.",
    tip: "Waiting for her name to be called? Put your phone away and offer her your hand.",
  },
  {
    id: "pms", name: "PMS", Icon: CloudMoon, Gesture: CloudLightning, ink: "#930f24",
    day: 27, title: "Less Noise. Still You.",
    subtitle: "A quieter evening doesn't have to be a colder one.",
    tip: "If the TV is getting on her nerves, turn it off. If she lifts the blanket, join her.",
  },
];

export default function WindowPicker() {
  return (
    <figure className={ui.picker} aria-label="Six cycle windows and ideas for partners">
      <fieldset className={ui.orbit}>
        <legend className="sr-only">Pick a window for an example</legend>
        <div className={ui.center}>
          <Image src="/home/little-closer.webp" alt="Two smiling figures hugging beneath a heart" width={1000} height={1000} priority unoptimized />
          {choices.map(({ id, Gesture, ink }) => (
            <span key={id} className={ui.gesture} data-window={id} style={{ color: ink }} aria-hidden="true">
              <Gesture strokeWidth={1.8} />
            </span>
          ))}
        </div>
        {choices.map(({ id, name, Icon }, index) => (
          <label key={id} className={ui.window}>
            <input type="radio" name="cycle-window" value={id} defaultChecked={!index} aria-describedby={"idea-" + id} />
            <Icon size={17} aria-hidden="true" />{name}
          </label>
        ))}
      </fieldset>
      <figcaption className={ui.ideas}>
        {choices.map(({ id, name, day, title, subtitle, tip, ink }) => (
          <div key={id} id={"idea-" + id} style={{ "--ink": ink }}>
            <span className={ui.day}>MoodMap · Day {day} · {name}</span>
            <strong className={ui.title}>{title}</strong>
            <p>{subtitle}</p>
            <p className={ui.tip}><b>One idea for today</b>{tip}</p>
            <a href={"#window-" + id}>Explore {name === "Period" ? "menstruation" : name === "PMS" ? name : name.toLowerCase()} <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
        ))}
        <small>28-day example · 5 period days · 5-day PMS window</small>
        <span className={ui.study}>The <a href="https://pubmed.ncbi.nlm.nih.gov/17201784/">hand-holding study</a> looked at stress. Day 19 is when MoodMap tells this story.</span>
      </figcaption>
    </figure>
  );
}
