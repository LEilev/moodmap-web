import Image from "next/image";
import { Bell, Heart } from "lucide-react";
import ui from "./TrackerGuide.module.css";

// Illustrative previews. Radio selection never stores, transmits or infers dates.
const examples = [
  {
    label: "PMS", when: "Before her period", art: "chocolate",
    title: "That chocolate was not abandoned",
    body: "On average, women ate about 170 more calories a day in the luteal phase than in the follicular phase.",
    move: "If you finish her chocolate, replace it before she gets home.",
  },
  {
    label: "Day 1", when: "Period", art: "warmth",
    title: "Hormones low. Cramps up.",
    body: "She can feel relieved that her period has started and still be in pain.",
    move: "If heat helps her, get the heating pad ready before she has to ask.",
  },
  {
    label: "Day 8", when: "Follicular", art: "date",
    title: "She mentioned that little restaurant.",
    body: "If she’s feeling more like herself again, pick up on the plans she was excited about.",
    move: "Find a table for two. Give her a time and a place to look forward to.",
  },
];

function Keepsake({ art }) {
  return (
    <svg viewBox="0 0 300 164" aria-hidden="true" className={ui.art} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M58 62v21M48 72h20M212 15v16M204 23h16M241 96v21M231 106h20" strokeWidth="2.3" />
      <path d="M66 115l-10 9m24 5-4 11M221 64l12-8m-7 22 17 1" />
      <circle cx="88" cy="38" r="3" fill="currentColor" stroke="none" />
      <circle cx="206" cy="135" r="3" fill="currentColor" stroke="none" />
      {art === "chocolate" ? (
        <g transform="rotate(18 150 84)">
          <rect x="105" y="15" width="90" height="150" rx="6" fill="#844737" />
          {[22, 49].map(y => [112,139,166].map(x => (
            <g key={x + "-" + y}>
              <rect x={x} y={y} rx="2" width="22" height="22" fill="#ac6650" stroke="#543027" strokeWidth="2" />
              <path d={`M${x + 5} ${y + 13}v-8h10`} stroke="#dfa27c" strokeWidth="2" />
            </g>
          )))}
          <path d="M100 65l13 9 11-11 16 12 20-10 14 9 24-13v57h-98z" fill="#fff8e5" />
          <path d="M100 80l21 5 20-5 15 7 21-8 22 4v80h-99z" fill="#df755b" />
          <path d="M150 139c-7-5-25-17-25-28 0-13 16-17 25-4 10-13 25-9 25 4 0 11-17 23-25 28z" fill="#fff8e5" />
        </g>
      ) : art === "warmth" ? (
        <g transform="rotate(-12 149 85)">
          <rect x="135" y="12" rx="5" width="30" height="25" fill="#fff8e5" />
          <path d="M128 25h44l-6 24q39 2 37 38v53q0 18-20 18h-66q-20 0-20-18V87q-1-36 37-38z" fill="#dc735d" />
          {[117,133,150,167,183].map(x => <path key={x} d={`M${x} 80v53`} stroke="#a33e2b" />)}
          <path d="M147 54h-10q-29 1-30 31" stroke="#ffd2b7" />
        </g>
      ) : (
        <g transform="rotate(12 150 85)">
          <rect x="80" y="34" width="140" height="120" rx="14" fill="#fffef9" />
          <path d="M80 69V47q0-13 13-13h114q13 0 13 13v22z" fill="#789974" />
          <path d="M112 22v25m76-25v25" strokeWidth="7" />
          <Heart x="123" y="83" width="54" height="54" strokeWidth="1.35" fill="#dc7159" />
        </g>
      )}
    </svg>
  );
}

export default function CycleDayExample() {
  return (
    <fieldset className={ui.sample}>
      <legend className="sr-only">Explore three example days in MoodMap</legend>
      {examples.map(({ label, when, art, title, body, move }, index) => (
        <label key={art} className={ui.choice}>
          <input type="radio" name="guide-example" value={art} defaultChecked={!index}
            aria-label={label + " · " + when} aria-describedby={"sample-" + art} />
          {label}
        </label>
      ))}
      {examples.map(({ art, title, body, move, when }, index) => (
        <div key={art} className={ui.panel} id={"sample-" + art} data-preview={art}>
          <Keepsake art={art} />
          <div className={ui.alert}>
            <div className={ui.brand}>
              <Image src="/icon.png?v=2" width={22} height={22} className="rounded-[5px]" alt="" />
              MoodMap <span><Bell size={14} aria-hidden="true" /> Example</span>
            </div>
            <p className={ui.when}>{when}</p>
            <h2>{title}</h2>
            <p>{body}{art === "chocolate" && <> <a href="#ref-7" className={ui.cite} aria-label="Scientific reference 7">[7]</a></>}</p>
            <div className={ui.move}>
              <strong>{index === 0 ? "Premium tip" : "Your move"}</strong>
              <p>{move}</p>
            </div>
          </div>
        </div>
      ))}
    </fieldset>
  );
}
