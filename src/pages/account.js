// pages/account.js
import Head from "next/head";
import Link from "next/link";
import BrandMark from "../components/BrandMark";
import { useRef, useState } from "react";

export async function getServerSideProps({ res }) {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader("Cache-Control", "private, no-store, max-age=0, must-revalidate");
  return { props: {} };
}

export default function AccountConfirmation() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");
  const [message, setMessage] = useState("");
  const sending = useRef(false);
  const requestId = useRef("");
  async function recover(event) {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true; setState("sending"); setMessage("");
    try {
      if (!requestId.current || state === "sent") {
        const bytes = new Uint8Array(16); window.crypto.getRandomValues(bytes);
        requestId.current = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
      }
      const response = await fetch("/api/recover-web-purchase", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), requestId: requestId.current }), signal: AbortSignal.timeout(55000),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.ok !== true) throw new Error(data.message || "We could not send your request. Please try again.");
      setState("sent"); setMessage(data.message);
    } catch (error) {
      setState("error");
      setMessage(error?.name === "TimeoutError" ? "The request is taking longer than expected. Check your inbox, then try again if needed." : error?.message || "Connection failed. Please try again.");
    } finally { sending.current = false; }
  }
  return (
    <>
      <Head>
        <title>Recover your web purchase · MoodMap</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <main className="mm-handoff-main">
      <div className="mm-handoff-card">
        <Link href="/" className="mm-handoff-brand"><BrandMark />MoodMap</Link>
        <h1>Recover your web purchase</h1>
        <p>
          Bought Premium on the MoodMap website? Request a new activation link
          using your current billing email address, then open it on your phone.
        </p>
        <form onSubmit={recover} className="mt-6 text-left">
          <label htmlFor="recovery-email" className="block font-semibold mb-2">Billing email</label>
          <input id="recovery-email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} disabled={state === "sending"}
            value={email} onChange={(event) => { setEmail(event.target.value); requestId.current = ""; if (state === "sent") setState("idle"); }}
            className="block w-full rounded-xl border border-white/30 bg-slate-950/50 px-4 py-3 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-describedby="recovery-help" />
          <p id="recovery-help" className="mm-handoff-help mt-2">Use the email registered with your subscription. If you changed it in the billing portal, use the updated address.</p>
          <button type="submit" disabled={state === "sending"} className="mm-handoff-primary w-full disabled:opacity-60">
            {state === "sending" ? "Checking your request…" : state === "sent" ? "Send a new link" : state === "error" ? "Try again" : "Email an activation link"}
          </button>
          <p role={state === "error" ? "alert" : "status"} aria-live="polite" className="mm-handoff-help mt-3">{message}</p>
        </form>
        <p className="mm-handoff-help mt-6">For purchases through Apple or Google, use Restore purchases inside MoodMap. Changes made in the billing portal may take a moment to appear in the app.</p>
        <Link
          href="/"
          className="mm-link"
        >
          ← Back to MoodMap
        </Link>

        <p className="mm-handoff-help">
          Need help? E‑mail 
          <a
            href="mailto:support@moodmap-app.com"
            className="underline hover:text-white"
          >
            support@moodmap-app.com
          </a>
          .
        </p>
      </div>
      </main>
    </>
  );
}
