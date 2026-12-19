import { useEffect, useRef, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import BrandMark from "../components/BrandMark";
import { PrivacyPreferencesButton } from "../components/SitePrivacy";
import { buyPath, checkoutHref, checkoutPlan, prepareCheckout } from "../lib/checkout-links.mjs";
import { checkoutReferralId } from "../lib/referral-attribution.mjs";
import { CONSENT_KEY, LEGACY_CONSENT_KEY, PRIVACY_CHANGE_EVENT, hasConsent } from "../lib/site-consent.mjs";
import { trackWebEvent } from "../lib/site-analytics.mjs";

export async function getServerSideProps({ query = {}, res }) {
  res.setHeader("Cache-Control", "private, no-store, max-age=0, must-revalidate");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  const plan = checkoutPlan(query.type ?? "monthly");
  const canonical = buyPath({ plan, via: query.via ?? query.ref });
  if (!plan) return { redirect: { destination: "/pro", permanent: false } };
  // Strip legacy customer/token/pk_* parameters before any optional script can load.
  const allowed = Object.fromEntries(new URL(canonical, "https://moodmap-app.com").searchParams);
  if (Object.keys(query).length !== Object.keys(allowed).length ||
      Object.entries(allowed).some(([key, value]) => query[key] !== value)) {
    return { redirect: { destination: canonical, permanent: false } };
  }
  return { props: { plan } };
}

export default function WebCheckout({ plan }) {
  const [referralEnabled, setReferralEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = useRef(null);
  const cleanHref = checkoutHref({ plan });

  useEffect(() => {
    const sync = () => setReferralEnabled(hasConsent(window, "referral"));
    const storage = (event) => {
      if ([CONSENT_KEY, LEGACY_CONSENT_KEY, null].includes(event.key)) sync();
    };
    sync();
    window.addEventListener(PRIVACY_CHANGE_EVENT, sync);
    window.addEventListener("storage", storage);
    return () => {
      window.removeEventListener(PRIVACY_CHANGE_EVENT, sync);
      window.removeEventListener("storage", storage);
      pending.current?.abort();
      pending.current = null;
    };
  }, []);

  const trackCheckout = () => trackWebEvent("begin_checkout", { plan, entry: "web" });
  const continueToCheckout = async (event) => {
    const enabled = hasConsent(window, "referral");
    const referralId = checkoutReferralId(window);
    // Recompute on the click so a later opt-out cannot leave an attributed URL behind.
    event.currentTarget.href = checkoutHref({ plan, referralEnabled: enabled, referralId });
    if (pending.current) {
      event.preventDefault();
      return;
    }
    if (!enabled || referralId || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      trackCheckout();
      return;
    }
    event.preventDefault();
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    try {
      const href = await prepareCheckout(window, { plan, signal: controller.signal });
      if (!href || controller.signal.aborted) return;
      trackCheckout();
      window.location.assign(href);
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  };
  const continueWithoutReferral = (event) => {
    pending.current?.abort();
    pending.current = null;
    setBusy(false);
    event.currentTarget.href = cleanHref;
    trackCheckout();
  };

  return (
    <>
      <Head>
        <title>MoodMap Premium checkout</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="referrer" content="no-referrer" />
      </Head>
      <main className="mm-handoff-main">
        <section className="mm-handoff-card" aria-labelledby="checkout-title">
          <Link className="mm-handoff-brand" href="/"><BrandMark />MoodMap</Link>
          <h1 id="checkout-title">Premium {plan === "yearly" ? "yearly" : "monthly"}</h1>
          <p>Continue to Stripe to review the current price and subscription terms before you pay.</p>
          <p className="mm-handoff-help">
            {referralEnabled
              ? "Referral tracking is on. We’ll try to credit the partner who shared your link. If the referral service is unavailable, your purchase can still continue."
              : "Optional referral tracking is off. You can continue without it, or review your privacy choices first."}
          </p>
          <PrivacyPreferencesButton />
          <p role="status" aria-live="polite" className="mm-handoff-status">
            {busy ? "Preparing checkout…" : "Checkout opens only when you continue."}
          </p>
          <a className="mm-handoff-primary" href={cleanHref} rel="noreferrer"
            aria-busy={busy} aria-disabled={busy} onClick={continueToCheckout}>
            {busy ? "Preparing checkout…" : "Continue to Stripe"}
          </a>
          {busy && <p className="mm-handoff-help"><a className="mm-link" href={cleanHref} rel="noreferrer"
            onClick={continueWithoutReferral}>Continue without a referral</a></p>}
          <noscript><p>The button works without JavaScript. Optional referral tracking stays off.</p></noscript>
          <Link className="mm-handoff-back" href="/pro">Explore MoodMap Premium</Link>
        </section>
      </main>
    </>
  );
}
