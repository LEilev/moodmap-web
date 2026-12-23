import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { SCENE_TEST } from "../src/lib/guide-preview-test.mjs";
import { CONSENT_KEY, LEGACY_CONSENT_KEY, CONSENT_VERSION, CONSENT_MAX_AGE_MS, migrateLegacyConsent, parseConsent, readConsent, saveConsent } from "../src/lib/site-consent.mjs";
import { analyticsPageAllowed, clickEventForLink, createAnalyticsController, safePagePath, sanitizeAnalyticsEvent } from "../src/lib/site-analytics.mjs";
import { clearReferral } from "../src/lib/referral-attribution.mjs";
import { checkoutHref, PLAN_LINKS } from "../src/lib/checkout-links.mjs";

function browser(path = "/") {
  return new JSDOM("<!doctype html><html><head></head><body></body></html>", {
    url: `https://moodmap-app.com${path}`,
    referrer: "https://example.com/private?email=someone@example.com",
  });
}
function events(win) {
  return (win.dataLayer || []).map((args) => Array.from(args)).filter((row) => row[0] === "event");
}

test("no optional scripts or analytics are queued before consent, or after essential-only choice", () => {
  const dom = browser("/learn/period-tracking-for-men?email=private@example.com&sig=secret");
  const controller = createAnalyticsController(dom.window, "G-TEST1234");
  assert.equal(controller.pageView(), false);
  assert.equal(controller.track("store_click", { platform: "ios" }), false);
  assert.equal(dom.window.document.scripts.length, 0);
  assert.equal(dom.window.dataLayer, undefined);
  saveConsent(dom.window, { analytics: false, referral: false });
  assert.equal(controller.pageView(), false);
  assert.equal(dom.window.document.scripts.length, 0);
  dom.window.close();
});

test("opt-in creates one GA script, exactly one initial pageview, and no raw URL or caller PII", () => {
  const dom = browser("/learn/period-tracking-for-men?ce=private@example.com&sig=secret#token");
  const win = dom.window;
  saveConsent(win, { analytics: true, referral: false });
  const controller = createAnalyticsController(win, "G-TEST1234");
  assert.equal(controller.pageView(), true);
  assert.equal(controller.pageView(), false);
  assert.equal(win.document.querySelectorAll("#mm-ga4").length, 1);
  controller.track("begin_checkout", { plan: "yearly", entry: "pro", email: "private@example.com", ref_code: "private-id", client_reference_hint: "customer-secret" });
  const rows = events(win);
  assert.deepEqual(rows.map((row) => row[1]), ["page_view", "begin_checkout"]);
  assert.equal(rows[0][2].page_location, "https://moodmap-app.com/learn/period-tracking-for-men");
  assert.equal(rows[0][2].page_referrer, "https://example.com");
  assert.equal(rows[1][2].plan, "yearly");
  assert.doesNotMatch(JSON.stringify(win.dataLayer), /private@example|customer-secret|private-id|sig=|#token/);
  win.history.replaceState({}, "", "/pro?email=other@example.com");
  assert.equal(controller.pageView(), true);
  win.history.replaceState({}, "", "/pro?email=third@example.com");
  assert.equal(controller.pageView(), false);
  dom.window.close();
});

test("section views are limited to defined public placements on the right page", () => {
  const { window: win } = browser("/?email=private@example.com#example");
  const controller = createAnalyticsController(win, "G-TEST1234");
  const view = placement => controller.track("section_view", {
    placement, choice: "food", note: "private", day: 27, section: "user input",
  });
  assert.equal(view("home-free-premium"), false);
  assert.equal(win.dataLayer, undefined);
  saveConsent(win, { analytics: true, referral: false });
  assert.equal(view("home-free-premium"), true);
  assert.equal(view("pro-date-night"), false);
  for (const invalid of ["", "food", "example", "plan", "constructor", "note", undefined]) {
    assert.equal(view(invalid), false);
  }
  win.history.replaceState({}, "", "/learn/support-partner-during-pms#timing");
  assert.equal(view("guide-examples"), true);
  assert.equal(view("guide-reminders"), true);
  win.history.replaceState({}, "", "/pro#pms-support");
  assert.equal(view("pro-date-night"), true);
  assert.equal(view("pro-pms-support"), true);
  saveConsent(win, { analytics: false, referral: false });
  assert.equal(view("pro-pms-support"), false);
  assert.deepEqual(events(win).map(row => row[2].placement), [
    "home-free-premium", "guide-examples", "guide-reminders", "pro-date-night", "pro-pms-support",
  ]);
  assert.doesNotMatch(JSON.stringify(events(win)), /#|private|user input|"note"|"choice"|"day"|food/);
  win.close();
});

test("the DuoSync guide reports only public sections after analytics consent", () => {
  const path = "/learn/moodmap-vs-duosync";
  const { window: win } = browser(path + "?private=secret#day-26");
  const controller = createAnalyticsController(win, "G-TEST1234");
  const view = section => controller.track("guide_section_view", { section, choice: "private", day: 26 });
  assert.equal(view("demo"), false);
  assert.equal(win.dataLayer, undefined);
  saveConsent(win, { analytics: true, referral: false });
  assert.equal(controller.pageView(), true);
  const sections = ["demo", "comparison", "download"];
  for (const section of sections) assert.equal(view(section), true);
  assert.equal(view("day-26"), false);
  saveConsent(win, { analytics: false, referral: false });
  assert.equal(view("download"), false);
  const rows = events(win);
  assert.deepEqual(rows.slice(1).map(row => row[2].section), sections);
  assert.ok(rows.every(row => row[2].page_path === path));
  assert.doesNotMatch(JSON.stringify(rows), /private|secret|day-26|"day"|"choice"/);
  win.close();
});

test("transaction/token and dynamic pages never initialize GA; an existing controller stops there", () => {
  for (const path of ["/thanks?s=cs_secret", "/activate?sig=secret", "/account", "/partner?code=private", "/users/private-person"]) {
    const dom = browser(path);
    saveConsent(dom.window, { analytics: true, referral: true });
    const controller = createAnalyticsController(dom.window, "G-TEST1234");
    assert.equal(controller.pageView(), false, path);
    assert.equal(controller.track("thanks_opened", { deep_link_rendered: true }), false, path);
    assert.equal(dom.window.document.scripts.length, 0, path);
    dom.window.close();
  }
  const dom = browser("/");
  saveConsent(dom.window, { analytics: true, referral: false });
  const controller = createAnalyticsController(dom.window, "G-TEST1234");
  controller.pageView();
  dom.window.history.replaceState({}, "", "/thanks?s=cs_secret");
  assert.equal(controller.track("thanks_opened", { deep_link_rendered: true }), false);
  assert.equal(dom.window["ga-disable-G-TEST1234"], true);
  assert.equal(events(dom.window).length, 1);
  dom.window.close();
});

test("GPC and DNT override stored acceptance, including a change after analytics loaded", () => {
  for (const [key, value] of [["globalPrivacyControl", true], ["doNotTrack", "1"]]) {
    const dom = browser("/?via=creator");
    saveConsent(dom.window, { analytics: true, referral: true });
    const controller = createAnalyticsController(dom.window, "G-TEST1234");
    controller.pageView();
    Object.defineProperty(dom.window.navigator, key, { configurable: true, value });
    assert.equal(readConsent(dom.window).analytics, false);
    assert.equal(readConsent(dom.window).referral, false);
    assert.equal(controller.track("store_click", { platform: "ios" }), false);
    assert.equal(dom.window["ga-disable-G-TEST1234"], true);
    const saved = saveConsent(dom.window, { analytics: true, referral: true });
    assert.equal(saved.analytics, false);
    assert.equal(saved.referral, false);
    dom.window.close();
  }
});

test("invalid, expired and future consent never enable tracking; unavailable storage has session-only choice", () => {
  const now = Date.now();
  for (const raw of ["bad json", null, { version: CONSENT_VERSION, analytics: "yes", referral: true, updatedAt: now },
    { version: CONSENT_VERSION, analytics: true, referral: true, updatedAt: now - CONSENT_MAX_AGE_MS },
    { version: CONSENT_VERSION, analytics: true, referral: true, updatedAt: now + 120000 }]) {
    assert.equal(parseConsent(raw, now), null);
  }
  const dom = browser("/");
  Object.defineProperty(dom.window, "localStorage", { configurable: true, value: {
    getItem() { return null; }, setItem() { throw new Error("storage unavailable"); },
  } });
  saveConsent(dom.window, { analytics: true, referral: false });
  assert.equal(readConsent(dom.window).analytics, true);
  saveConsent(dom.window, { analytics: false, referral: false });
  delete dom.window.__mmPrivacySession;
  assert.equal(readConsent(dom.window).analytics, false, "A saved session fallback survives a document reload without restoring stale consent");
  dom.window.close();
});

test("v1 migration preserves Analytics and expiry, resets referral, and clears only old attribution data", () => {
  for (const analytics of [true, false]) {
    const dom = browser("/pro?via=creator_7");
    const win = dom.window;
    const previous = { version: 1, analytics, referral: true, updatedAt: Date.now() - 10_000 };
    win.__mmPrivacySession = { ...previous };
    for (const storage of [win.localStorage, win.sessionStorage]) {
      storage.setItem(LEGACY_CONSENT_KEY, JSON.stringify(previous));
      storage.setItem("mm_referral_slug_v1", "creator_7");
      storage.setItem("promotekit_referral", "unique-id-123");
      storage.setItem("unrelated-setting", "keep");
    }
    win.promotekit_referral = "unique-id-123";
    win.document.cookie = "promotekit_referral=unique-id-123; Path=/";
    win.document.cookie = "_ga=keep; Path=/";
    migrateLegacyConsent(win);
    clearReferral(win);
    const expected = { ...previous, version: CONSENT_VERSION, referral: false };
    assert.deepEqual(readConsent(win), expected);
    assert.deepEqual(win.__mmPrivacySession, expected);
    for (const storage of [win.localStorage, win.sessionStorage]) {
      assert.deepEqual(JSON.parse(storage.getItem(CONSENT_KEY)), expected);
      assert.equal(storage.getItem(LEGACY_CONSENT_KEY), null);
      assert.equal(storage.getItem("mm_referral_slug_v1"), null);
      assert.equal(storage.getItem("promotekit_referral"), null);
      assert.equal(storage.getItem("unrelated-setting"), "keep");
    }
    assert.equal(win.promotekit_referral, undefined);
    assert.equal(win.document.cookie, "_ga=keep");
    assert.equal(saveConsent(win, { analytics, referral: true }).referral, true, "Only a new explicit choice may enable referrals");
    dom.window.close();
  }
});

test("blocked migration still disables historical referrals, and a newer v2 choice survives migration", () => {
  const dom = browser("/buy?type=monthly");
  const win = dom.window;
  const legacy = { version: 1, analytics: true, referral: true, updatedAt: Date.now() - 10000 };
  const originalStorage = win.localStorage;
  originalStorage.setItem(LEGACY_CONSENT_KEY, JSON.stringify(legacy));
  Object.defineProperty(win, "localStorage", { configurable: true, value: {
    getItem: (key) => originalStorage.getItem(key),
    setItem() { throw new Error("storage unavailable"); },
    removeItem() { throw new Error("storage unavailable"); },
  } });
  migrateLegacyConsent(win);
  assert.deepEqual(readConsent(win), { ...legacy, version: CONSENT_VERSION, referral: false });
  const fresh = saveConsent(win, { analytics: true, referral: true });
  delete win.__mmPrivacySession;
  migrateLegacyConsent(win);
  assert.deepEqual(readConsent(win), fresh, "The new session choice takes precedence over the old persistent record");
  const withdrawn = saveConsent(win, { analytics: false, referral: false });
  delete win.__mmPrivacySession;
  assert.deepEqual(readConsent(win), withdrawn, "A stale persisted opt-in cannot override a newer withdrawal");
  dom.window.close();
});

test("checkout uses only fixed Payment Links and an explicitly enabled referral ID", () => {
  for (const plan of ["monthly", "yearly"]) {
    for (const referralEnabled of [false, true]) {
      assert.equal(checkoutHref({
        plan, referralEnabled,
        pkParams: { pk_referral: "unique-id", pk_email: "private@example.com" },
        referral: { id: "unique-id" },
        via: "creator_7",
      }), PLAN_LINKS[plan], "Old slug and pk_* fallbacks are ignored");
    }
    assert.equal(checkoutHref({ plan, referralEnabled: false, referralId: "vendor-id" }), PLAN_LINKS[plan]);
    const attributed = new URL(checkoutHref({ plan, referralEnabled: true, referralId: "vendor-id" }));
    assert.equal(attributed.searchParams.get("client_reference_id"), "vendor-id");
    assert.equal(attributed.searchParams.size, 1);
    for (const referralId of ["default", "DEFAULT", "bad id", "x".repeat(129), null]) {
      assert.equal(checkoutHref({ plan, referralEnabled: true, referralId }), PLAN_LINKS[plan]);
    }
  }
  for (const plan of ["https://buy.stripe.com/untrusted", "toString", "constructor", null]) {
    assert.equal(checkoutHref({ plan }), "/pro");
  }
  assert.equal(checkoutHref(), "/pro");
});

test("delegated link classification distinguishes store, Premium and checkout clicks without sending their query", () => {
  const dom = browser("/learn/period-tracking-for-men");
  const a = dom.window.document.createElement("a");
  a.dataset.mmPlacement = "guide-end";
  a.dataset.mmContext = "/learn/period-tracking-for-men";
  dom.window.document.body.append(a);
  a.href = "https://apps.apple.com/us/app/moodmap/id6746102626?token=secret";
  let result = clickEventForLink(a, dom.window.location.href);
  assert.equal(result.name, "store_click");
  assert.equal(result.params.platform, "ios");
  a.href = "/pro?via=creator";
  result = clickEventForLink(a, dom.window.location.href);
  assert.equal(result.name, "premium_click");
  a.href = "/buy?type=yearly&ce=private@example.com";
  result = clickEventForLink(a, dom.window.location.href);
  assert.equal(result.name, "checkout_click");
  assert.notEqual(result.name, "begin_checkout");
  assert.equal(sanitizeAnalyticsEvent(result.name, result.params).plan, "yearly");
  assert.doesNotMatch(JSON.stringify(result), /private@example|secret|creator/);
  assert.equal(sanitizeAnalyticsEvent("some_arbitrary_event", { email: "private" }), null);
  assert.deepEqual(sanitizeAnalyticsEvent("thanks_opened", null), { source: "web", deep_link_rendered: false });
  assert.equal(safePagePath("/private-person@example.com?sig=secret"), "/other");
  assert.equal(analyticsPageAllowed("/thanks"), false);
  assert.ok(dom.window.localStorage.getItem(CONSENT_KEY) === null);
  dom.window.close();
});

test("optional inline demo trial assigns only consenting guide visits and keeps the arm through Premium", () => {
  for (const [byte, arm] of [[127, "A"], [128, "B"]]) {
    const dom = browser("/learn/support-partner-during-pms#listen");
    const win = dom.window;
    const controller = createAnalyticsController(win, "G-TEST1234", true);
    const root = win.document.documentElement;
    Object.defineProperty(win.crypto, "getRandomValues", { value: array => array.fill(byte) });
    assert.equal(controller.pageView(), false);
    assert.equal(win.sessionStorage.length, 0);
    assert.equal(root.dataset.mmPreview, undefined);
    saveConsent(win, { analytics: true, referral: false });
    assert.ok(controller.pageView());
    assert.equal(events(win)[0][2].guide_variant, arm);
    assert.equal(events(win)[0][2].pms_variant, undefined);
    assert.equal(win.sessionStorage.getItem("mm_pms_example_v1"), null);
    assert.equal(root.dataset.mmPreview, arm);
    controller.track("premium_click", { guide_variant: "ignore", text: "secret" });
    win.history.replaceState({}, "", "/pro#phase-pms");
    const pro = createAnalyticsController(win, "G-TEST1234", true);
    pro.pageView();
    pro.track("store_click", { platform: "android" });
    assert.deepEqual(events(win).map(row => row[2].guide_variant), [arm, arm, arm, arm]);
    win.history.replaceState({}, "", "/learn/help-without-asking");
    pro.track("guide_copy", { guide_variant: "ignore", note: "secret" });
    assert.equal(events(win).at(-1)[2].guide_variant, undefined);
    assert.doesNotMatch(JSON.stringify(events(win)), /#listen|#phase-pms|ignore|secret/);
    saveConsent(win, { analytics: false, referral: false });
    pro.disable();
    assert.equal(win.sessionStorage.getItem("mm_guide_preview_v1"), null);
    assert.equal(root.dataset.mmPreview, undefined);
    dom.window.close();
  }
});

test("the PMS situation variant is opt-in, stays in the tab and is removed on withdrawal", () => {
  for (const [byte, arm] of [[127, "A"], [128, "B"]]) {
    const { window: win } = browser("/learn/support-partner-during-pms#pms-examples");
    Object.defineProperty(win.crypto, "getRandomValues", { value: array => array.fill(byte) });
    const controller = createAnalyticsController(win, "G-TEST1234", false);
    assert.equal(controller.pageView(), false);
    assert.equal(win.sessionStorage.length, 0);
    saveConsent(win, { analytics: true, referral: false });
    assert.ok(controller.pageView());
    const expected = SCENE_TEST ? arm : undefined;
    assert.equal(win.document.documentElement.dataset.mmPmsExample, expected);
    controller.track("section_view", { placement: "guide-examples", pms_variant: "ignore", note: "private text" });
    win.history.replaceState({}, "", "/pro#pms-support");
    controller.pageView();
    controller.track("store_click", { platform: "ios" });
    assert.deepEqual(events(win).map(e => e[2].pms_variant), Array(4).fill(expected));
    assert.doesNotMatch(JSON.stringify(events(win)), /ignore|private text|guide_variant/);
    saveConsent(win, { analytics: false, referral: false });
    controller.disable();
    assert.equal(win.document.documentElement.dataset.mmPmsExample, undefined);
    assert.equal(win.sessionStorage.length, 0);
    win.close();
  }
});

test("blocked storage, direct Premium and an already open situation keep the default copy unassigned", () => {
  for (const mode of ["blocked", "pro", "reading"]) {
    const { window: win } = browser(mode === "pro" ? "/pro" : "/learn/support-partner-during-pms");
    if (mode === "reading") win.document.body.innerHTML = '<div id="pms-examples"><input type="radio" value="phone" checked></div>';
    if (mode === "blocked") Object.defineProperty(win, "sessionStorage", { get() { throw new Error("blocked"); } });
    saveConsent(win, { analytics: true, referral: false });
    assert.ok(createAnalyticsController(win, "G-TEST1234", false).pageView());
    assert.equal(events(win)[0][2].pms_variant, undefined);
    assert.equal(win.document.documentElement.dataset.mmPmsExample, undefined);
    win.close();
  }
});

test("direct Premium, blocked storage and a disabled test keep the full example unassigned", () => {
  for (const mode of ["pro", "blocked", "off"]) {
    const dom = browser(mode === "pro" ? "/pro" : "/learn/support-partner-during-pms");
    const win = dom.window;
    saveConsent(win, { analytics: true, referral: false });
    if (mode === "blocked") Object.defineProperty(win, "sessionStorage", { get() { throw new Error("blocked"); } });
    const controller = createAnalyticsController(win, "G-TEST1234", mode !== "off");
    assert.ok(controller.pageView());
    assert.equal(events(win)[0][2].guide_variant, undefined);
    assert.equal(win.document.documentElement.dataset.mmPreview, undefined);
    dom.window.close();
  }
});
