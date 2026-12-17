import Image from "next/image";
import {
  ArrowDown, Droplet, Sprout, Sun, Sunset, Moon, CloudMoon,
  Coffee, Flower2, Sparkles, HeartHandshake, MoonStar, CloudLightning,
} from "lucide-react";
import ui from "./WindowPicker.module.css";

const choices = [
  { id: "menstruation", name: "Period", Icon: Droplet, Gesture: Coffee, ink: "#a73922", tip: "If cramps are setting in, get her heating pad ready before she asks." },
  { id: "follicular", name: "Follicular", Icon: Sprout, Gesture: Flower2, ink: "#38613a", tip: "She’s excited about a new idea? Ask what she wants to try first." },
  { id: "ovulation", name: "Ovulation", Icon: Sun, Gesture: Sparkles, ink: "#965401", tip: "If she’s flirting with you, put your phone down and flirt back." },
  { id: "post-ovulation", name: "Post-ovulation", Icon: Sunset, Gesture: HeartHandshake, ink: "#255568", tip: "Had a great night together? Tell her what you’re still smiling about." },
  { id: "luteal", name: "Luteal", Icon: Moon, Gesture: MoonStar, ink: "#614272", tip: "She’s tired but wants company? Bring dinner and keep it easy." },
  { id: "pms", name: "PMS", Icon: CloudMoon, Gesture: CloudLightning, ink: "#930f24", tip: "If even small noises are getting to her, turn off the TV before you talk." },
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
        {choices.map(({ id, name, tip }) => (
          <div key={id} id={"idea-" + id}>
            <p>{tip}</p>
            <a href={"#window-" + id}>Explore {name === "Period" ? "menstruation" : name === "PMS" ? name : name.toLowerCase()} <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
        ))}
      </figcaption>
    </figure>
  );
}
