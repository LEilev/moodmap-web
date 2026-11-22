import { CONSENT_KEY, LEGACY_CONSENT_KEY, PRIVACY_CHANGE_EVENT, hasConsent } from "./site-consent.mjs";
import { analyticsPageAllowed } from "./site-analytics.mjs";

// The site ID and script URL match the last active MoodMap integration.
export const PROMOTEKIT_SITE_ID = "88e4dc38-2a9b-412b-905d-5b91bb454187";
export const PROMOTEKIT_SCRIPT_URL = "https://cdn.promotekit.com/promotekit.js";
export const REFERRAL_STATUS_EVENT = "moodmap:referral-status";
export const REFERRAL_WAIT_MS = 3000;

const referralKey = (key) => key === "mm_referral_slug_v1" || /^_?promotekit(?:[_:-]|$)/i.test(key);

// The same public-page allowlist keeps both vendors off token-bearing and unknown routes.
export function referralPageAllowed(pathname) {
  return analyticsPageAllowed(pathname);
}

export function validReferralSlug(value) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{1,32}$/.test(value) && value.toLowerCase() !== "default";
}

export function validReferralId(value) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(value) && value.toLowerCase() !== "default";
}

/** Only the vendor's actual ID is a checkout reference. A URL slug is never a fallback. */
export function checkoutReferralId(win) {
  if (!win || !hasConsent(win, "referral") || !referralPageAllowed(win.location.pathname)) return null;
  return validReferralId(win.promotekit_referral) ? win.promotekit_referral : null;
}

/** Consent is checked at the side-effect boundary, even when called outside SitePrivacy. */
export function ensureReferralScript(win) {
  if (!win || !hasConsent(win, "referral") || !referralPageAllowed(win.location.pathname) || win.__mmOptionalResetting) return null;
  let script = win.document.getElementById("mm-promotekit");
  if (script) return script;
  script = win.document.createElement("script");
  script.id = "mm-promotekit";
  script.async = true;
  script.referrerPolicy = "origin";
  script.src = PROMOTEKIT_SCRIPT_URL;
  script.dataset.promotekit = PROMOTEKIT_SITE_ID;
  script.dataset.mmState = "loading";
  const status = (state) => {
    script.dataset.mmState = state;
    win.dispatchEvent(new win.CustomEvent(REFERRAL_STATUS_EVENT));
  };
  script.addEventListener("load", () => status("loaded"), { once: true });
  script.addEventListener("error", () => status("error"), { once: true });
  try { win.document.head.append(script); } catch { return null; }
  return script;
}

/** A bounded readiness check; it never navigates, calls an API, or invents an ID. */
export function waitForReferral(win, { timeoutMs = REFERRAL_WAIT_MS, signal } = {}) {
  return new Promise((resolve) => {
    let poll;
    let deadline;
    let finished = false;
    const finish = (status, referralId = null) => {
      if (finished) return;
      finished = true;
      win.clearTimeout(poll);
      win.clearTimeout(deadline);
      win.removeEventListener(PRIVACY_CHANGE_EVENT, check);
      win.removeEventListener(REFERRAL_STATUS_EVENT, check);
      win.removeEventListener("storage", storage);
      signal?.removeEventListener("abort", aborted);
      resolve({ status, referralId });
    };
    const aborted = () => finish("aborted");
    const check = () => {
      if (signal?.aborted) return aborted();
      if (!hasConsent(win, "referral") || !referralPageAllowed(win.location.pathname)) return finish("disabled");
      const referralId = checkoutReferralId(win);
      if (referralId) return finish("ready", referralId);
      if (script?.dataset.mmState === "error") return finish("unavailable");
      win.clearTimeout(poll);
      poll = win.setTimeout(check, 50);
    };
    const storage = (event) => {
      if ([CONSENT_KEY, LEGACY_CONSENT_KEY, null].includes(event.key)) check();
    };
    if (signal?.aborted) return aborted();
    const script = ensureReferralScript(win);
    if (!script) return finish("disabled");
    win.addEventListener(PRIVACY_CHANGE_EVENT, check);
    win.addEventListener(REFERRAL_STATUS_EVENT, check);
    win.addEventListener("storage", storage);
    signal?.addEventListener("abort", aborted, { once: true });
    const boundedMs = Number.isFinite(timeoutMs) ? Math.min(Math.max(timeoutMs, 0), REFERRAL_WAIT_MS) : REFERRAL_WAIT_MS;
    deadline = win.setTimeout(() => finish("unavailable"), boundedMs);
    check();
  });
}

/** Local cleanup only. Never reads a URL, sends a request, or changes an Analytics cookie. */
export function clearReferral(win) {
  for (const name of ["localStorage", "sessionStorage"]) {
    try {
      const storage = win[name];
      const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index));
      keys.filter((key) => key && referralKey(key)).forEach((key) => storage.removeItem(key));
    } catch { /* Storage may be blocked. */ }
  }
  try { delete win.promotekit_referral; } catch { /* An old vendor global may be non-configurable. */ }

  const hostname = win.location.hostname;
  const domains = new Set(["", hostname, `.${hostname}`]);
  if (hostname === "moodmap-app.com" || hostname.endsWith(".moodmap-app.com")) {
    domains.add("moodmap-app.com");
    domains.add(".moodmap-app.com");
  }
  const paths = new Set(["/"]);
  const segments = win.location.pathname.split("/").filter(Boolean);
  segments.forEach((_, index) => {
    const path = `/${segments.slice(0, index + 1).join("/")}`;
    paths.add(path);
    paths.add(`${path}/`);
  });
  try {
    win.document.cookie.split(";").forEach((cookie) => {
      const name = cookie.trim().split("=")[0];
      if (!referralKey(name)) return;
      domains.forEach((domain) => paths.forEach((path) => {
        win.document.cookie = `${name}=; Max-Age=0; Path=${path}; SameSite=Lax${domain ? `; Domain=${domain}` : ""}`;
      }));
    });
  } catch { /* Consent checks still prevent use of an old referral ID. */ }
}
