"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import {
  ArrowDown, Droplet, Sprout, Sun, Sunset, Moon, CloudMoon,
  Coffee, Flower2, Sparkles, HeartHandshake, MoonStar, CloudLightning,
} from "lucide-react";
import ui from "./WindowPicker.module.css";

// A separate 28/5/5 example cycle. These editorial tips and the adaptations
// on days 16 and 19 belong to the guide, independent of a visitor’s estimate.
const choices = [
  {
    id: "menstruation", name: "Period", Icon: Droplet, Gesture: Coffee, ink: "#a73922",
    day: 1, title: "Day One. Better Mood. Worse Pain?",
    subtitle: "As bleeding begins, PMS may ease just as cramps or menstrual headaches arrive.",
    tip: "Cramps in the middle of the movie? Get the heating pad and rewind the part she missed.",
  },
  {
    id: "follicular", name: "Follicular", Icon: Sprout, Gesture: Flower2, ink: "#38613a",
    day: 6, title: "She's Getting Her Day Back",
    subtitle: "As cramps ease, “Do I feel up to it?” can turn into “What time?”",
    tip: "She’s ready to get outside again? “Coffee by the water? I’ll grab our jackets.”",
  },
  {
    id: "ovulation", name: "Ovulation", Icon: Sun, Gesture: Sparkles, ink: "#965401",
    day: 14, title: "More Than Good Company",
    subtitle: "She may want more company, more flirting, and more of you.",
    tip: "She keeps stealing your shirt? Tell her exactly why you like it better on her.",
  },
  {
    id: "post-ovulation", name: "Post-ovulation", Icon: Sunset, Gesture: HeartHandshake, ink: "#255568",
    day: 16, title: "Progesterone’s Other Job Is in Her Brain",
    subtitle: "After ovulation, progesterone rises. Her body can convert some of it into allopregnanolone.",
    tip: "Still thinking about that kiss in the kitchen? Text her. “I walked past the fridge and grinned.”",
  },
  {
    id: "luteal", name: "Luteal", Icon: Moon, Gesture: MoonStar, ink: "#614272",
    day: 19, title: "A Rough Night Can Follow Her Into Today",
    subtitle: "Some women sleep less well as their period approaches. A packed evening may feel like one job too many.",
    tip: "She barely slept and you’ve got dinner plans? “Let’s go early. I’ll move the reservation.”",
  },
  {
    id: "pms", name: "PMS", Icon: CloudMoon, Gesture: CloudLightning, ink: "#930f24",
    day: 27, title: "Less Noise. Still You.",
    subtitle: "A quieter evening doesn't have to be a colder one.",
    tip: "If the TV is getting on her nerves, turn it off. If she lifts the blanket, join her.",
  },
];

export default function WindowPicker() {
  const picker = useRef(null);

  // An incoming #idea-* bookmark can point to a different radio than the
  // one picked earlier. Native controls and CSS also work before hydration.
  useEffect(() => {
    function followExampleLink() {
      const radio = Array.from(picker.current.querySelectorAll("input")).find(
        (input) => "#" + input.getAttribute("aria-describedby") === window.location.hash
      );
      if (radio) radio.checked = true;
    }
    followExampleLink();
    window.addEventListener("hashchange", followExampleLink);
    return () => window.removeEventListener("hashchange", followExampleLink);
  }, []);

  return (
    <figure ref={picker} className={ui.picker} aria-label="Six cycle windows and ideas for partners">
      <span className={ui.prompt}>Explore an example</span>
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
        {choices.map(({ id, name, Icon }) => (
          <label key={id} className={ui.window}>
            <input type="radio" name="cycle-window" value={id} autoComplete="off" aria-describedby={"idea-" + id} />
            <Icon size={17} aria-hidden="true" />{name}
          </label>
        ))}
      </fieldset>
      <figcaption className={ui.ideas}>
        {choices.map(({ id, name, day, title, subtitle, tip, ink }) => (
          <div key={id} id={"idea-" + id} style={{ "--ink": ink }}>
            <span className={ui.day}>Example · Day {day} · {name}</span>
            <strong className={ui.title}>{title}</strong>
            <p>{subtitle}</p>
            <p className={ui.tip}><b>One idea to try</b>{tip}</p>
            <a href={"#window-" + id}>Explore {name === "Period" ? "menstruation" : name === "PMS" ? name : name.toLowerCase()} <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
        ))}
        <small>28-day example · 5 period days · 5-day PMS window</small>
      </figcaption>
    </figure>
  );
}
