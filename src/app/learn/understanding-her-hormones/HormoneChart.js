import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Example } from "../CalendarExamples";
import ui from "../CalendarExamples.module.css";
import ExampleTabs from "../ExampleTabs";
import styles from "./HormoneChart.module.css";

export const estradiolStudy = {
  title: "Anckaert et al. (2021). Estradiol, luteinizing hormone and progesterone across the menstrual cycle.",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8042396/",
};

// 28-day reference series from the app's src/data/hormoneData.js.
// Each trace is scaled to its own maximum. These are modeled levels.
const estradiol = [
  34, 36.6667, 39.3333, 42, 53.3333, 64.6667, 76, 98, 120, 142, 185, 228, 264, 230,
  190, 132, 135.5294, 139.0588, 142.5882, 146.1176, 149.6471, 145.5, 140.5, 126, 102, 78, 54, 34,
];
const progesterone = [
  0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.5, 0.5, 0.6, 0.6, 0.6, 0.7, 0.8, 1,
  1.1, 3.1, 5.2, 8.8, 12.5, 14.2, 16, 15.6, 13.9, 11.5, 9.2, 6.8, 2.5, 0.4,
];

function Trace({ values, day, dashed }) {
  const peak = Math.max(...values);
  const heights = values.map(value => (114 - 93 * value / peak).toFixed(1));
  return (
    <g className={dashed ? styles.progesterone : styles.estradiol}>
      <polyline points={heights.map((y, index) => [12 * (index + 1), y].join(",")).join(" ")}
        fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round" strokeDasharray={dashed ? "6 4" : undefined} />
      <circle cx={12 * day} cy={heights[day - 1]} r="5.2" stroke="white" strokeWidth="1.8" fill="currentColor" />
    </g>
  );
}

function Chart({ day }) {
  return (
    <div className={ui.paper}>
      <div className={styles.legend} aria-hidden="true">
        <span className={styles.estradiol}>Estradiol</span>
        <span className={styles.progesterone}>Progesterone</span>
      </div>
      <svg className={styles.chart} viewBox="0 0 348 144" role="img"
        aria-label={"Day " + day + " of a 28-day example. Estradiol peaks on day 13, then rises again on days 17–21. Progesterone peaks on day 21."}>
        <path d="M12 114H336 M12 65H336 M12 21H336" stroke="#e9e5de" />
        <line x1={12 * day} x2={12 * day} y1="9" y2="116" stroke="currentColor" strokeWidth="1.4" />
        <Trace day={day} values={estradiol} />
        <Trace day={day} values={progesterone} dashed />
        {[1, 8, 14, 21, 28].map(tick => (
          <text key={tick} x={12 * tick} y="136" fontSize="14" fontWeight={tick === day ? 780 : 510} textAnchor="middle" fill="currentColor">{tick}</text>
        ))}
      </svg>
      <div className={styles.observation}>
        {day === 8 ? "Estradiol is climbing. Progesterone is still low." : "Progesterone is at its peak in this example. See the smaller rise in estradiol?"}
      </div>
    </div>
  );
}

export default function HormoneChart() {
  return (
    <Example name="hormones" title="Hormones · 28-day example">
      <ExampleTabs id="hormones-preview" label="Cycle day on the chart" initial={1} options={
        [8, 21].map(day => ({ label: "Day " + day, content: <Chart day={day} /> }))
      } />
      <p className={ui.hint}>Modeled patterns. Each line uses its own scale. MoodMap doesn’t measure her hormone levels.</p>
      <details className={styles.science}>
        <summary><span className={ui.label}>Science · Library example</span>Does estradiol make a comeback after its big peak around ovulation?</summary>
        <p>Blood tests showed two peaks in the group’s estradiol levels. A large peak around ovulation gave way to a smaller one later, when progesterone was highest.</p>
        <a className={styles.more} href={estradiolStudy.url}>Read the study <ArrowUpRight size={16} aria-hidden="true" /></a>
      </details>
      <Link href="/intelligence#hormones-and-capacity" className={styles.more}>
        How to read the chart <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </Example>
  );
}
