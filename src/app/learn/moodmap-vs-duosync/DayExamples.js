import Image from "next/image";
import Link from "next/link";
import ExampleTabs from "../ExampleTabs";
import { DAILY_EXAMPLES } from "../../../lib/notification-examples.mjs";
import examples from "./examples.json";
import s from "./Comparison.module.css";

const { days, curves, pms } = examples;

// Static English examples from MoodMap for a 28-day cycle, 5 bleeding days,
// 5 days of PMS guidance. Curve values are relative to each modeled peak.
export function References({ ids }) {
  return ids.map(id => <a key={id} className={s.ref} href={"#source-" + id} aria-label={"Source " + id}>[{id}]</a>);
}

function Chart({ day }) {
  const names = Object.keys(curves);
  const label = names.map(name => name + " " + Math.round(curves[name][day - 1]) + "%").join(", ");
  const x = 20 * (day - 1);
  const y = value => +(153 - 1.42 * value).toFixed(2);
  return (
    <figure className={s.chart}>
      <div>
        <select aria-label={"Choose a hormone for Day " + day}>
          {names.map(name => <option key={name}>{name}</option>)}
        </select>
        <strong>Day {day}</strong>
      </div>
      <svg viewBox="0 0 540 161" preserveAspectRatio="none" role="img"
        aria-label={`Day ${day}, relative to each hormone’s own modeled peak. ${label}`}>
        <path d="M0 11H540 M0 82H540 M0 153H540" stroke="#b4b5a7" strokeDasharray="4 4" fill="none" />
        <path d={`M${x} 1V158`} stroke="#6d4e42" strokeDasharray="3 3" />
        {names.map(name => (
          <g key={name}>
            <polyline points={curves[name].map((value, i) => 20 * i + "," + y(value)).join(" ")}
              fill="none" stroke="#a43728" strokeWidth="3" vectorEffect="non-scaling-stroke" />
            <path d={`M${x} ${y(curves[name][day - 1])}h0.01`} stroke="#8b2c20" strokeLinecap="round" strokeWidth="9" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
      </svg>
      <div className={s.ticks} aria-hidden="true"><span>Day 1</span><span>14</span><span>28</span></div>
      <figcaption>Choose a hormone to see its typical pattern. Each curve uses its own scale. The dotted line marks Day {day}.</figcaption>
    </figure>
  );
}

function Day({ example }) {
  const { day, windowDay, capacity, title, subtitle, hormones, refs, brief, risk, move, science } = example;
  const notification = DAILY_EXAMPLES[example.notificationKey];
  return (
    <>
      <div className={s.notice}>
        <div>
          <div className={s.from}><Image src="/brand/moodmap-mark.png" alt="" width={26} height={26} unoptimized />MoodMap<span>Free notification</span></div>
          <strong>{notification.hook}</strong>
          <p>{notification.body}</p>
        </div>
      </div>
      <div className={s.body}>
        <div className={s.context}>
          <button popoverTarget="pms-guide">PMS window · Day {windowDay} of 5</button>
          <button popoverTarget="capacity" aria-label={`Capacity ${capacity}%, how the planning score works`}>Capacity {capacity}%</button>
        </div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
        <details>
          <summary>Hormones · Full explanation &amp; chart</summary>
          <Chart day={day} />
          {hormones.map(line => <p key={line}>{line}</p>)}
          <p>Research for Day {day} <References ids={refs} /></p>
        </details>
        <details>
          <summary>Daily Brief &amp; Risk Assessment previews</summary>
          <strong>Daily Brief</strong><p>{brief}</p>
          <strong>Risk Assessment</strong><p>{risk}</p>
        </details>
        <div className={s.move}>
          <span>Day {day} · {move.lane} · Free Move</span>
          <h3>{move.title}</h3>
          <p>{move.action}</p>
        </div>
        <details>
          <summary>Why does this help?</summary>
          {move.why.map(line => <p key={line} className={line.startsWith("“") ? s.dialogue : undefined}>{line}</p>)}
        </details>
        <details>
          <summary><span><small>Science · Free answer</small>{science.question}</span></summary>
          {science.answer.map(line => <p key={line}>{line}</p>)}
          <p><a href={"#source-" + science.ref}>See the source</a></p>
        </details>
      </div>
      <div className={s.paid}><strong>Premium adds this to the notification</strong>{notification.premiumAddition}</div>
    </>
  );
}

export function DayExamples() {
  return (
    <div id="three-days" className={s.demo} data-guide-milestone="demo">
      <ExampleTabs id="moodmap-days" label="Choose a cycle day" options={days.map(example => ({
        label: "Day " + example.day,
        content: <Day example={example} />,
      }))} />
    </div>
  );
}

function Sheet({ id, title, children }) {
  return (
    <aside className={s.sheet} popover="auto" id={id} aria-labelledby={id + "-title"}>
      <div><h2 id={id + "-title"}>{title}</h2>
        <button popoverTarget={id} popoverTargetAction="hide">Close</button>
      </div>
      {children}
    </aside>
  );
}

export function Guides() {
  return (
    <>
      <Sheet id="capacity" title="What is Capacity?">
        <p><strong>Capacity is a planning score.</strong> MoodMap combines modeled hormone changes with the expected impact of bleeding days. It can’t measure her energy.</p>
        <p>Say you booked dinner and concert tickets. She’s excited about the band but wants a slower evening. Keep the concert. Eat at home and give yourselves an extra hour.</p>
        <p><Link href="/intelligence">How MoodMap calculates Capacity</Link></p>
      </Sheet>
      <Sheet id="pms-guide" title="PMS window">
        <p>{pms.intro}</p>
        <p>Explore the eight topics below or <Link href="/learn/support-partner-during-pms#pms-examples">try six situations from different PMS days</Link> in MoodMap 5.2.0.</p>
        {pms.sections.map(topic => (
          <details name="pms-topic" key={topic.id} open={topic.id === "stress"}>
            <summary>{topic.title}</summary>
            <p>{topic.summary}</p><p>{topic.why}</p><p><strong>{topic.action}</strong></p>
            {topic.sourceIds.map(id => {
              const source = pms.sources.find(source => source.id === id);
              return <p key={id}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></p>;
            })}
          </details>
        ))}
        <p className={s.note}>{pms.researchScope} {pms.careNote}</p>
      </Sheet>
    </>
  );
}
