export const CONSENT_KEY = "mm_web_privacy_v2";
export const LEGACY_CONSENT_KEY = "mm_web_privacy_v1";
export const CONSENT_VERSION = 2;
export const CONSENT_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;
export const PRIVACY_OPEN_EVENT = "moodmap:privacy-open";
export const PRIVACY_CHANGE_EVENT = "moodmap:privacy-change";

export function browserRequestsPrivacy(win) {
  const nav = win?.navigator;
  return nav?.globalPrivacyControl === true ||
    [nav?.doNotTrack, win?.doNotTrack].some((value) => value === "1" || value === "yes");
}

export function parseConsent(raw, now = Date.now()) {
  try {
    const value = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (![1, CONSENT_VERSION].includes(value?.version) || typeof value.analytics !== "boolean" ||
        typeof value.referral !== "boolean" || !Number.isFinite(value.updatedAt) ||
        value.updatedAt > now + 60_000 || now - value.updatedAt >= CONSENT_MAX_AGE_MS) return null;
    // Reopening referrals requires a new choice. Keep a v1 Analytics decision and
    // its original expiry, but never turn a historical referral opt-in back on.
    return {
      version: CONSENT_VERSION, analytics: value.analytics,
      referral: value.version === CONSENT_VERSION && value.referral,
      updatedAt: value.updatedAt,
    };
  } catch {
    return null;
  }
}

export function readConsent(win) {
  if (!win) return null;
  if (browserRequestsPrivacy(win)) {
    return { version: CONSENT_VERSION, analytics: false, referral: false, updatedAt: Date.now(), browserOptOut: true };
  }
  const candidates = [parseConsent(win.__mmPrivacySession)];
  for (const name of ["sessionStorage", "localStorage"]) {
    for (const key of [CONSENT_KEY, LEGACY_CONSENT_KEY]) {
      try { candidates.push(parseConsent(win[name].getItem(key))); } catch { /* Storage may be blocked. */ }
    }
  }
  return candidates.filter(Boolean).sort((a, b) => b.updatedAt - a.updatedAt)[0] || null;
}

/** Migrate locally without extending expiry or enabling the reopened referral category. */
export function migrateLegacyConsent(win) {
  if (!win) return;
  const session = parseConsent(win.__mmPrivacySession);
  if (session) win.__mmPrivacySession = session;
  for (const name of ["localStorage", "sessionStorage"]) {
    try {
      const storage = win[name];
      const current = parseConsent(storage.getItem(CONSENT_KEY));
      const legacy = parseConsent(storage.getItem(LEGACY_CONSENT_KEY));
      const next = [current, legacy].filter(Boolean).sort((a, b) => b.updatedAt - a.updatedAt)[0];
      if (next) {
        storage.setItem(CONSENT_KEY, JSON.stringify(next));
        storage.removeItem(LEGACY_CONSENT_KEY);
      }
    } catch {
      // readConsent also migrates in memory when a store cannot be written.
    }
  }
}

export function saveConsent(win, choice) {
  const blocked = browserRequestsPrivacy(win);
  const previous = readConsent(win);
  const consent = {
    version: CONSENT_VERSION,
    analytics: !blocked && choice.analytics === true,
    referral: !blocked && choice.referral === true,
    updatedAt: Math.max(Date.now(), (previous?.updatedAt || 0) + 1),
  };
  // Only the privacy decision is essential storage. No visitor identifier is created.
  win.__mmPrivacySession = consent;
  try {
    win.localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    try { win.localStorage.removeItem(LEGACY_CONSENT_KEY); } catch { /* Newest choice wins. */ }
    try { win.sessionStorage.removeItem(CONSENT_KEY); } catch { /* A newer persisted decision takes precedence. */ }
    try { win.sessionStorage.removeItem(LEGACY_CONSENT_KEY); } catch { /* Newest choice wins. */ }
  } catch {
    // A full localStorage must not retain an older opt-in after the user declines.
    try { win.localStorage.removeItem(CONSENT_KEY); } catch { /* Use the newer session decision. */ }
    try { win.localStorage.removeItem(LEGACY_CONSENT_KEY); } catch { /* Use the newer session decision. */ }
    try { win.sessionStorage.setItem(CONSENT_KEY, JSON.stringify(consent)); } catch { /* This document still honors the choice. */ }
  }
  win.dispatchEvent(new win.CustomEvent(PRIVACY_CHANGE_EVENT));
  return consent;
}

export function hasConsent(win, category) {
  return readConsent(win)?.[category] === true;
}
