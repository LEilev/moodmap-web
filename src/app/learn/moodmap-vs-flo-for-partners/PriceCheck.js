"use client";

import { useEffect, useState } from "react";
import styles from "./PriceCheck.module.css";

// Parse minor units directly. A third decimal digit could be a thousands
// separator, so reject the whole entry instead of guessing the currency.
function readPrice(text) {
  const value = text.trim();
  if (!value) return null;
  if (!/^(?:\d{1,10}(?:[.,]\d{1,2})?|[.,]\d{1,2})$/.test(value)) return NaN;
  const [whole, fraction = ""] = value.split(/[.,]/);
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

function compare(moodMap, flo, decimal) {
  if (Number.isNaN(moodMap) || Number.isNaN(flo)) {
    return "Enter up to 10 digits and two decimal places. Skip currency symbols and thousands separators.";
  }
  if (moodMap === null || flo === null) return "Enter both prices to see the difference.";
  if (moodMap === flo) return "Both plans cost the same for this billing period.";

  const [lower, higher] = moodMap < flo ? ["MoodMap", "Flo"] : ["Flo", "MoodMap"];
  const difference = Math.abs(moodMap - flo);
  const amount = (difference / 100).toFixed(2).replace(".", decimal);
  const tenths = Math.round(difference * 1000 / Math.max(moodMap, flo));
  let percent = String(tenths / 10) + "%";
  if (tenths === 0) percent = "under 0.1%";
  if (tenths === 1000 && Math.min(moodMap, flo) > 0) percent = "over 99.9%";
  return `${lower} costs ${percent.replace(".", decimal)} less than ${higher}. You save ${amount} per billing period.`;
}

export default function PriceCheck() {
  const [ready, setReady] = useState(false);
  const [moodMap, setMoodMap] = useState("");
  const [flo, setFlo] = useState("");
  useEffect(() => setReady(true), []);
  if (!ready) return null;

  const first = readPrice(moodMap);
  const second = readPrice(flo);
  const invalid = Number.isNaN(first) || Number.isNaN(second);
  const decimal = (moodMap + flo).includes(",") ? "," : ".";

  return (
    <details className={styles.check} data-price-check="">
      <summary>Compare your renewal prices</summary>
      <div className={styles.body}>
        <p>Enter both renewal totals in the same currency for the same billing period. Use 0 for a free plan.</p>
        <div className={styles.fields}>
          <label>MoodMap Premium
            <input type="text" inputMode="decimal" autoComplete="off" spellCheck={false}
              value={moodMap} onChange={event => setMoodMap(event.target.value)}
              aria-invalid={Number.isNaN(first)} aria-describedby="renewal-result" />
          </label>
          <label>Flo Premium
            <input type="text" inputMode="decimal" autoComplete="off" spellCheck={false}
              value={flo} onChange={event => setFlo(event.target.value)}
              aria-invalid={Number.isNaN(second)} aria-describedby="renewal-result" />
          </label>
        </div>
        <output id="renewal-result" aria-live="polite" aria-atomic="true" data-invalid={invalid}>
          {compare(first, second, decimal)}
        </output>
        <small>Your entries stay on this page.</small>
      </div>
    </details>
  );
}
