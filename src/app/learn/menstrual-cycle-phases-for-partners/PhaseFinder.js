import { GuideStoreLinks } from "../../../components/GuideArticle";
import SourceNumbers from "./SourceNumbers";
import PhaseEstimate from "./PhaseEstimate";
import { SLUG } from "./guideData";
import ui from "./PhaseFinder.module.css";

export default function PhaseFinder() {
  return (
    <section className={ui.finder} aria-labelledby="phase-question">
      <h2 id="phase-question">What phase is my partner in today?</h2>
      <PhaseEstimate intro={
        <p className={ui.intro}>
          Count the first day of her period as <strong>Day 1</strong>. If it started 7 days ago, today is <strong>Day 8</strong>.
          In a 28-day cycle with 5 days of bleeding, that falls in MoodMap’s follicular window.{" "}
          <SourceNumbers value="2, 27" />
        </p>
      }>
        <p className={ui.bridge}>See what today could mean for you both.</p>
        <GuideStoreLinks path={SLUG} placement="guide-window-overview" compact
          subscriptionNote="Get one free Move a day and see why it helps." />
      </PhaseEstimate>
      <p className={ui.limit}>Cycle length and ovulation timing can vary. A date alone can’t confirm ovulation.{" "}
        <a href="#cycle-variation">See the 28-day example</a>
      </p>
    </section>
  );
}
