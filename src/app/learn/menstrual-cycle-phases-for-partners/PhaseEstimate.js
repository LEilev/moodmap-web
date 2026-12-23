"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ChevronDown } from "lucide-react";
import { defaults, estimatePhase, localDate, settings } from "./phaseTiming.mjs";
import ui from "./PhaseFinder.module.css";

const windows = {
  menstruation: {
    name: "Menstruation",
    insight: "As bleeding starts, PMS may ease even while cramps kick in.",
    action: "If warmth helps her, plug in the heating pad and put the controls within reach.",
  },
  follicular: {
    name: "Follicular",
    insight: "Estradiol typically rises before ovulation. As cramps ease, a night out may sound good again.",
    action: "She mentioned the night market? “It opens at six. Want to grab dinner there?”",
  },
  ovulation: {
    name: "Ovulation",
    insight: "Near ovulation, some women notice more desire. A calendar can’t tell you what she wants tonight.",
    action: "She’s flirting across the table? Put your phone down and flirt back.",
  },
  "post-ovulation": {
    name: "Post-ovulation",
    insight: "After ovulation, progesterone starts to rise. There’s no fixed timetable for desire.",
    action: "Had a great night together? Tell her over breakfast what you’re still smiling about.",
  },
  luteal: {
    name: "Luteal",
    insight: "Progesterone raises body temperature after ovulation. Some women sleep less well before their period.",
    action: "Rough night? Take care of breakfast and give her another half hour in bed.",
  },
  pms: {
    name: "PMS",
    insight: "In the days before a period, fatigue or irritability can make a noisy evening feel like hard work.",
    action: "She still wants the date but dreads the restaurant? Bring dinner home and put on your playlist.",
  },
};

const initial = { mode: "days", value: "", lengths: defaults };
const example = { day: 8, window: "follicular" };

function duration(n) {
  return n === 1 ? "1 day" : `${n} days`;
}

function Idea({ estimate, lengths }) {
  const { day, window: key } = estimate || example;
  const idea = windows[key];
  const { cycle, bleeding, pms } = lengths;
  return (
    <div className={ui.idea}>
      <h3>{estimate ? "Estimated" : "Example ·"} Day {day} · {idea.name} window</h3>
      {estimate && <p className={ui.basis}>Based on a {cycle}-day cycle, {bleeding} bleeding {bleeding === 1 ? "day" : "days"} and {pms ? `a ${pms}-day PMS window` : "the PMS window turned off"}.</p>}
      <p>{idea.insight}</p>
      <p className={ui.ideaAction}><strong>One thing to try today</strong>{idea.action}</p>
    </div>
  );
}

export default function PhaseEstimate({ intro, children }) {
  const [ready, setReady] = useState(false);
  const [entry, setEntry] = useState(initial);
  const [showSettings, setShowSettings] = useState(false);
  const [result, setResult] = useState(null);
  const input = useRef(null);
  const output = useRef(null);
  const { mode, value, lengths } = entry;
  const dateMode = mode === "date";

  function reset() {
    setEntry(initial);
    setShowSettings(false);
    setResult(null);
  }

  useEffect(() => {
    setReady(true);
    // Clear in-page history and back/forward cache restores as well as normal exits.
    const restore = event => { if (event.persisted) reset(); };
    window.addEventListener("pageshow", restore);
    window.addEventListener("pagehide", reset);
    window.addEventListener("popstate", reset);
    return () => {
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("pagehide", reset);
      window.removeEventListener("popstate", reset);
    };
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    const card = output.current;
    card.focus({ preventScroll: true });
    // Leave the reader in place when the result is already fully visible.
    const box = card.getBoundingClientRect();
    const panel = document.querySelector(".mm-privacy-panel")?.getBoundingClientRect();
    const bottom = panel && panel.left < box.right && panel.right > box.left
      ? panel.top : window.innerHeight;
    if (box.top < 84 || box.bottom > bottom - 12) {
      card.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [result]);

  function change(patch) {
    setEntry({ ...entry, ...patch });
    setResult(null);
  }

  function calculate() {
    const answer = estimatePhase(mode, value, lengths);
    setResult(answer);
    if (answer.error) input.current.focus();
    else setShowSettings(false);
  }

  function edit(clear = false) {
    if (clear) reset();
    else setResult(null);
    requestAnimationFrame(() => input.current?.focus());
  }

  // No URL fragment, history entry, telemetry event or per-window store URL.
  function explore() {
    const heading = document.getElementById("window-" + result.window);
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
  }

  const current = result?.window ? result : null;
  return (
    <>
      {!current && intro}
      {/* Unnamed inputs outside a form keep dates out of browser submissions. */}
      <div className={ui.controls} inert={!ready} hidden={!!current || result?.unknown}>
        <label className={ui.label} htmlFor="phase-start">
          {dateMode ? "First day of her last period" : "How many days ago did her last period start?"}
        </label>
        <div className={ui.row}>
          <input id="phase-start" key={mode} ref={input} autoComplete="off"
            type={dateMode ? "date" : "text"} inputMode={dateMode ? undefined : "numeric"}
            max={dateMode ? localDate() : undefined} enterKeyHint="done" value={value}
            aria-invalid={!!result?.error}
            aria-describedby={result?.error ? "estimate-error" : dateMode ? undefined : "count-help"}
            onChange={event => change({ value: event.target.value })}
            onKeyDown={event => {
              if (event.key === "Enter") {
                event.preventDefault();
                calculate();
              }
            }} />
          <button className={ui.primary} type="button" onClick={calculate}>Estimate her phase</button>
        </div>
        {result?.error && <p className={ui.error} id="estimate-error" role="alert">{result.error}</p>}
        <div className={ui.options}>
          {!dateMode && <span id="count-help">Today = 0. Yesterday = 1.</span>}
          <button type="button" onClick={() => {
            change({ mode: dateMode ? "days" : "date", value: "" });
            requestAnimationFrame(() => input.current?.focus());
          }}>{dateMode ? "Use days ago instead" : "Use a date instead"}</button>
        </div>
        <button type="button" className={ui.adjust} aria-expanded={showSettings}
          aria-controls="phase-adjustments" onClick={() => setShowSettings(!showSettings)}>
          <span>{lengths.cycle}-day cycle · {lengths.bleeding} bleeding {lengths.bleeding === 1 ? "day" : "days"} · {lengths.pms ? `${lengths.pms} PMS ${lengths.pms === 1 ? "day" : "days"}` : "PMS off"}</span>
          <strong>Adjust <ChevronDown size={15} aria-hidden="true" /></strong>
        </button>
        <div className={ui.settings} hidden={!showSettings} id="phase-adjustments">
          {Object.entries(settings).map(([key, field]) => (
            <label key={key}>{field.label}
              <select value={lengths[key]} autoComplete="off" onChange={event =>
                change({ lengths: { ...lengths, [key]: Number(event.target.value) } })}>
                {Array.from({ length: field.max - field.min + 1 }, (_, i) => field.min + i).map(n =>
                  <option key={n} value={n}>{n === 0 ? "Off" : duration(n)}</option>)}
              </select>
            </label>
          ))}
        </div>
        <p className={ui.privacy}>Calculated on this device. We don’t save or send your entries.</p>
        <div className={ui.options}>
          <button type="button" className={ui.unknown} onClick={() => {
            setEntry(initial);
            setShowSettings(false);
            setResult({ unknown: true });
          }}>I don’t know when it started</button>
          {(value || dateMode || lengths !== defaults) && <button type="button" onClick={() => edit(true)}>Clear</button>}
        </div>
      </div>
      <div className={ui.result} ref={output} tabIndex={-1} role="region" aria-label="Cycle guidance">
        <div aria-live="polite" aria-atomic="true">
          {result?.unknown && <p className={ui.noDate}>You can still explore the six windows below. If she’s shared when her next period is due, you can start with that date in MoodMap.</p>}
          <Idea estimate={current} lengths={lengths} />
        </div>
        {children}
        <div className={ui.links}>
          {current
            ? <button type="button" onClick={explore}>Explore this window <ArrowDown size={15} aria-hidden="true" /></button>
            : <a href="#everyday-examples">Explore all six windows <ArrowDown size={15} aria-hidden="true" /></a>}
          {(current || result?.unknown) && <button type="button" onClick={() => edit()}>Change details</button>}
          {current && <button type="button" onClick={() => edit(true)}>Clear</button>}
        </div>
      </div>
    </>
  );
}
