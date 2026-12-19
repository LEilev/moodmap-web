import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Example } from "../CalendarExamples";
import ui from "../CalendarExamples.module.css";
import ExampleTabs from "../ExampleTabs";
import styles from "./FertileWindow.module.css";

const days = [9, 10, 11, 12, 13, 14, 15, 16, 17];

function WindowRow({ title, start, estimate }) {
  const end = estimate + 1;
  return (
    <>
      <div className={styles.range}>{title} · Days {start}–{end}</div>
      <div className={styles.days} aria-hidden="true">
        {days.map(day => (
          <span key={day} className={day === estimate ? styles.estimate : day >= start && day <= end ? styles.inside : undefined}>
            {day}
          </span>
        ))}
      </div>
    </>
  );
}

function CycleExample({ length }) {
  // The app's standard 14-day luteal estimate for these two example lengths.
  const estimate = length - 14;
  return (
    <div className={ui.paper}>
      <div className={ui.label}>Estimated ovulation · Day {estimate}</div>
      <WindowRow title="Fertile window" start={estimate - 5} estimate={estimate} />
      <WindowRow title="Ovulation window" start={estimate - 1} estimate={estimate} />
    </div>
  );
}

export default function FertileWindow() {
  return (
    <Example name="fertile-window" title="Calendar · Example">
      <ExampleTabs id="fertile-window-preview" label="Example cycle length" options={
        [28, 30].map(length => ({ label: length + " days", content: <CycleExample length={length} /> }))
      } />
      <p className={ui.hint}>
        The dark circle marks the estimated day of ovulation. Pregnancy is possible on unmarked days.
        {" "}<strong>Don’t use these estimates for contraception or fertility planning.</strong>
      </p>
      <Link href="/intelligence#how-the-model-works" className={styles.more}>
        How MoodMap estimates these dates <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </Example>
  );
}
