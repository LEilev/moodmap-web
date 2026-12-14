"use client";

import { useState } from "react";
import { cycleDayFromElapsed } from "./guideData";
import tracker from "./TrackerGuide.module.css";

// The example is deliberately local and hypothetical. It collects no dates,
// personal cycle information or analytics events, and it predicts no phase.
export default function CycleDayExample() {
  const [elapsed, setElapsed] = useState(7);
  const day = cycleDayFromElapsed(elapsed);
  return (
    <figure className={tracker.figure} data-tracker-figure="cycle-day">
      <p className={tracker.kicker}>Interactive educational example</p>
      <h3>Understanding cycle days</h3>
      <div className={tracker.sliderHeading}>
        <label htmlFor="elapsed-cycle-days">Days since her period started</label>
        <span aria-hidden="true" className={tracker.elapsed}>{elapsed}</span>
      </div>
      <input id="elapsed-cycle-days" className={tracker.slider} type="range" min="0" max="27" step="1" value={elapsed}
        onChange={(event) => setElapsed(Number(event.target.value))}
        aria-valuetext={`${elapsed} elapsed days, cycle day ${day}`} aria-describedby="cycle-day-note" />
      <div className={tracker.rangeEnds} aria-hidden="true"><span>0 days</span><span>27 days</span></div>
      <div className={tracker.dayGrid} aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => i + 1).map((number) => <span key={number} data-selected={number === day ? "true" : undefined}>{number}</span>)}
      </div>
      <div className={tracker.dayResult}>
        <div><span>Current cycle day in this example</span><output htmlFor="elapsed-cycle-days" aria-live="polite">Day {day}</output></div>
        <span className={tracker.equation}>{elapsed} + 1 = {day}</span>
      </div>
      <noscript><p>The slider requires JavaScript. The initial example shows seven elapsed days, or cycle day eight.</p></noscript>
      <figcaption id="cycle-day-note">This example counts elapsed days from a hypothetical period start. The 28 numbered days are illustrative, not a universal cycle length. It does not confirm ovulation or biological phase.</figcaption>
    </figure>
  );
}
