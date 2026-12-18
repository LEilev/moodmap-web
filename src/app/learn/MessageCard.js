"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Share2 } from "lucide-react";
import { SITE_ORIGIN, trackWebEvent } from "../../lib/site-analytics.mjs";
import styles from "./MessageCard.module.css";

const subscribe = () => () => {};
const capabilities = () => typeof navigator.share === "function" ? "share" : "copy";
const server = () => "static";

// Only public, prewritten text and a fixed guide URL leave the page on request.
// Neither a visitor's current URL nor their chosen message goes into analytics.
export default function MessageCard({ message, href, options, label = "A text for him" }) {
  const mode = useSyncExternalStore(subscribe, capabilities, server);
  const [choice, setChoice] = useState(0);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const selected = options?.[choice] ?? { message, href };
  const url = SITE_ORIGIN + selected.href;
  const copy = selected.message + "\n\n" + url;

  async function send(share) {
    setBusy(true);
    setStatus("");
    try {
      if (share) await navigator.share({ text: selected.message, url });
      else await navigator.clipboard.writeText(copy);
      setStatus(share ? "shared" : "copied");
      trackWebEvent(share ? "guide_share" : "guide_copy");
    } catch (error) {
      if (error?.name !== "AbortError") setStatus("manual");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={styles.card} data-guide-message="">
      <span className={styles.label}>{label}</span>
      {options && <noscript><p>Copy the text below and the address of the linked guide into your chat.</p></noscript>}
      {options && mode !== "static" && <div role="group" aria-label="Choose a message" className={styles.options}>
        {options.map(({ name }, i) => <button type="button" key={name}
          aria-pressed={choice === i} disabled={busy} onClick={() => { setChoice(i); setStatus(""); }}>{name}</button>)}
      </div>}
      <div className={styles.text} aria-live="polite">{selected.message}</div>
      <Link className={styles.link} href={selected.href}>Preview the guide he’ll get <ArrowUpRight size={15} aria-hidden="true" /></Link>
      {mode !== "static" && <div className={styles.actions}>
        <button type="button" disabled={busy} onClick={() => send(false)}>
          {status === "copied" ? <Check size={17} aria-hidden="true"/> : <Copy size={16} aria-hidden="true"/>}
          {status === "copied" ? "Copied" : "Copy text & link"}
        </button>
        {mode === "share" && <button type="button" disabled={busy} onClick={() => send(true)}><Share2 size={16} aria-hidden="true"/> Share</button>}
      </div>}
      <div role="status" className={styles.status}>
        {status === "manual" && <>Select and copy the message below.<textarea aria-label="Message and guide link" readOnly value={copy} rows={6} onFocus={e => e.target.select()} /></>}
        {status === "copied" && "Paste it into your chat and make it yours."}
        {status === "shared" && "Sharing options closed."}
      </div>
    </div>
  );
}
