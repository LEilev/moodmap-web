import Image from "next/image";
import { ArrowDown, Bell, Heart } from "lucide-react";
import { DAILY_EXAMPLES } from "../../../lib/notification-examples.mjs";
import ui from "./TrackerGuide.module.css";

// Illustrative previews. Radio selection never stores, transmits or infers dates.
const examples = [
  { label: "PMS", when: "Before her period", art: "chocolate", ...DAILY_EXAMPLES.chocolate },
  { label: "Day 1", when: "Period", art: "warmth", ...DAILY_EXAMPLES.period },
  { label: "Day 8", when: "Follicular", art: "talk", ...DAILY_EXAMPLES.follicular },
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
        <g transform="rotate(-6 150 85)">
          <path d="M77 58q0-33 34-33h48q32 0 32 33t-32 33h-41l-28 17 5-21q-18-8-18-29z" fill="#fff8e5" />
          {[108, 133, 158].map(x => <circle key={x} cx={x} cy="56" r="5" fill="#71946d" stroke="none"/>)}
          <path d="M131 108q0-32 33-32h33q32 0 32 32 0 18-17 27l4 18-26-13h-26q-33 0-33-32z" fill="#93b18c" />
          <Heart x="162" y="90" width="36" height="36" strokeWidth="1.8" fill="#f2a591" />
        </g>
      )}
    </svg>
  );
}

export default function CycleDayExample() {
  return (
    <fieldset className={ui.sample}>
      <legend className="sr-only">Explore three example days in MoodMap</legend>
      {examples.map(({ label, when, art }, index) => (
        <label key={art} className={ui.choice}>
          <input type="radio" name="guide-example" value={art} defaultChecked={!index}
            aria-label={label + " · " + when} aria-describedby={"sample-" + art} />
          {label}
        </label>
      ))}
      {examples.map(({ art, hook, body, premiumAddition, when }) => (
        <div key={art} className={ui.panel} id={"sample-" + art} data-preview={art}>
          <Keepsake art={art} />
          <div className={ui.alert}>
            <div className={ui.brand}>
              <Image src="/favicon-96x96.png" unoptimized width={22} height={22} className="rounded-[5px]" alt="" />
              MoodMap <span><Bell size={14} aria-hidden="true" /> Daily · Premium example</span>
            </div>
            <p className={ui.when}>{when}</p>
            <h2>{hook}</h2>
            <p>{body}</p>
            {art === "chocolate" && <small className={ui.study}>Compared with the follicular phase. <a href="#ref-7" aria-label="Scientific reference 7">[7]</a></small>}
            <div className={ui.move}>
              <strong>Premium tip</strong>
              <p>{premiumAddition}</p>
            </div>
          </div>
        </div>
      ))}
      <div className={ui.more}>
        The insight above is free. Open MoodMap for today’s full hormone explanation, a Move and its WHY. Premium adds the tip to your notification.
        <a href="#get-started">See the three setup steps <ArrowDown size={16} aria-hidden="true" /></a>
      </div>
    </fieldset>
  );
}
