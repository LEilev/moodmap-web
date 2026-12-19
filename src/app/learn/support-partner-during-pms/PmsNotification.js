import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DAILY_EXAMPLES } from "../../../lib/notification-examples.mjs";
import { PREVIEW_TEST } from "../../../lib/guide-preview-test.mjs";
import ExampleTabs from "../ExampleTabs";
import { Example } from "../CalendarExamples";
import ui from "../CalendarExamples.module.css";
import styles from "./PmsNotification.module.css";

function Daily({ premium }) {
  const { hook, body, premiumAddition } = DAILY_EXAMPLES.pms;
  return (
    <>
      <div className={ui.paper}>
        <strong className={ui.headline}>{hook}</strong>
        <div>{body}{premium && <> <span className={styles.tip}>{premiumAddition}</span></>}</div>
      </div>
      <p className={ui.hint}>{premium
        ? <>One daily notification. Premium adds the <span className={styles.tip}>highlighted tip</span>.</>
        : "Free includes this insight, today’s full hormone explanation and a Move with its WHY in the app."}</p>
    </>
  );
}

export default function PmsNotification() {
  return (
    <>
      <div className={styles.preview}>
        <Example name="daily-pms" title="Daily · PMS example">
          <ExampleTabs id="daily-pms" label="Compare Daily notifications" initial={1} options={[
            { label: "Free", content: <Daily /> },
            { label: "Premium", content: <Daily premium /> },
          ]} />
        </Example>
      </div>
      <Link href={PREVIEW_TEST ? "/pro#phase-pms" : "#download"} data-mm-placement="guide-preview" className={styles.link}>
        {PREVIEW_TEST ? "See a PMS notification in MoodMap" : "Get MoodMap"} <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </>
  );
}
