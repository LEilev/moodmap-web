import test, { afterEach, beforeEach } from "node:test";
import assert from "node:assert/strict";
import React, { act } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { installDom } from "./helpers/dom.mjs";
import { loadJsx } from "./helpers/load-jsx.mjs";
import { LEGACY_CONSENT_KEY, saveConsent } from "../src/lib/site-consent.mjs";
import { PLAN_LINKS, prepareCheckout } from "../src/lib/checkout-links.mjs";
import { REFERRAL_STATUS_EVENT, ensureReferralScript } from "../src/lib/referral-attribution.mjs";

const { default: BuyPage, getServerSideProps: buyProps } = await loadJsx("src/pages/buy.js", { "next/head": () => null });
const { getServerSideProps: goProps } = await loadJsx("src/pages/go.js");
const { getServerSideProps: dynamicGoProps } = await loadJsx("src/pages/go/[type].js");
const h = React.createElement;
let dom;
beforeEach(() => { dom = installDom("https://moodmap-app.com/buy?type=monthly&via=creator_7"); });
afterEach(() => { cleanup(); dom.restore(); });

function response() {
  const headers = {};
  return { headers, setHeader: (name, value) => { headers[name] = value; } };
}

function observeNavigation() {
  const navigations = [];
  const real = dom.window;
  const location = {
    get href() { return real.location.href; },
    get pathname() { return real.location.pathname; },
    get hostname() { return real.location.hostname; },
    assign: (href) => navigations.push(href),
  };
  // Only the browser navigation boundary is replaced; DOM and event behavior stay real.
  const bound = new Set(["addEventListener", "removeEventListener", "dispatchEvent", "setTimeout", "clearTimeout"]);
  globalThis.window = new Proxy(real, {
    get: (target, key) => {
      if (key === "location") return location;
      const value = Reflect.get(target, key, target);
      return bound.has(key) ? value.bind(target) : value;
    },
  });
  return navigations;
}

test("monthly and yearly web and affiliate checkout share the standard Stripe prices", async () => {
  assert.deepEqual(PLAN_LINKS, {
    monthly: "https://buy.stripe.com/aFabJ27zZgea0lgfzP3ks03", // $3.99/month
    yearly: "https://buy.stripe.com/6oU5kE2fFgea2to2N33ks04", // $29.99/year
  });
  // Promo attribution adds an ID, never a different or more expensive Payment Link.
  for (const [plan, expected] of Object.entries(PLAN_LINKS)) {
    const href = await prepareCheckout(dom.window, { plan });
    assert.equal(href, expected);
  }
});

test("legacy entry routes preserve only known plans and public slugs, with private response headers", async () => {
  for (const type of ["monthly", "yearly"]) {
    const res = response();
    const result = await dynamicGoProps({ params: { type }, query: {
      via: "creator_7", type: "untrusted", client_reference_id: "injected", ce: "private@example.com",
      pk_referral: "injected", returnUrl: "https://untrusted.example/",
    }, res });
    assert.deepEqual(result, { redirect: { destination: `/buy?type=${type}&via=creator_7`, permanent: false } });
    assert.match(res.headers["Cache-Control"], /no-store/);
    assert.equal(res.headers["Referrer-Policy"], "no-referrer");
    assert.equal(res.headers["X-Robots-Tag"], "noindex, nofollow");
  }
  for (const type of ["https://untrusted.example/", ["monthly", "yearly"], "constructor"]) {
    assert.equal((await goProps({ query: { type }, res: response() })).redirect.destination, "/pro");
  }
  for (const via of ["default", "bad slug", ["creator_7", "other"], "x".repeat(33)]) {
    assert.equal((await goProps({ query: { type: "monthly", via }, res: response() })).redirect.destination, "/buy?type=monthly");
  }
  assert.equal((await goProps({ query: { type: "yearly", ref: "creator_7" }, res: response() })).redirect.destination,
    "/buy?type=yearly&via=creator_7");
});

test("buy renders a known plan only after legacy customer and attribution parameters are removed", async () => {
  assert.deepEqual(await buyProps({ query: { type: "yearly", via: "creator_7" }, res: response() }), { props: { plan: "yearly" } });
  const dirty = await buyProps({ query: {
    type: "monthly", via: "creator_7", ce: "private@example.com", sig: "secret", pk_referral: "fake-id", client_reference_id: "fake-id",
  }, res: response() });
  assert.equal(dirty.redirect.destination, "/buy?type=monthly&via=creator_7");
  assert.equal((await buyProps({ query: {}, res: response() })).redirect.destination, "/buy?type=monthly");
  assert.equal((await buyProps({ query: { type: "https://untrusted.example/" }, res: response() })).redirect.destination, "/pro");
});

test("essential-only and historical opt-ins buy without loading PromoteKit or forwarding a stale ID", async () => {
  const win = dom.window;
  win.promotekit_referral = "old-vendor-id";
  win.localStorage.setItem(LEGACY_CONSENT_KEY, JSON.stringify({ version: 1, analytics: true, referral: true, updatedAt: Date.now() }));
  assert.equal(await prepareCheckout(win, { plan: "monthly" }), PLAN_LINKS.monthly);
  saveConsent(win, { analytics: false, referral: false });
  assert.equal(await prepareCheckout(win, { plan: "yearly" }), PLAN_LINKS.yearly);
  assert.equal(win.document.scripts.length, 0);
});

test("script load alone is not readiness; checkout waits for the actual vendor ID", async () => {
  const win = dom.window;
  saveConsent(win, { analytics: false, referral: true });
  let resolved = false;
  const pending = prepareCheckout(win, { plan: "monthly" }).then((value) => { resolved = true; return value; });
  const script = win.document.getElementById("mm-promotekit");
  script.dispatchEvent(new win.Event("load"));
  await Promise.resolve();
  assert.equal(resolved, false);
  assert.equal(ensureReferralScript(win), script);
  win.promotekit_referral = "real-vendor-id_123";
  win.dispatchEvent(new win.CustomEvent(REFERRAL_STATUS_EVENT));
  const url = new URL(await pending);
  assert.equal(url.searchParams.get("client_reference_id"), "real-vendor-id_123");
  assert.equal(url.searchParams.size, 1);
  assert.doesNotMatch(url.href, /creator_7|pk_/);
  assert.equal(win.document.scripts.length, 1);
});

test("script failure and bounded timeout leave a clean, usable checkout instead of a slug/default ID", async () => {
  const win = dom.window;
  saveConsent(win, { analytics: false, referral: true });
  win.promotekit_referral = "default";
  const timedOut = await prepareCheckout(win, { plan: "monthly", timeoutMs: 10 });
  assert.equal(timedOut, PLAN_LINKS.monthly);
  const failed = prepareCheckout(win, { plan: "yearly" });
  win.document.getElementById("mm-promotekit").dispatchEvent(new win.Event("error"));
  assert.equal(await failed, PLAN_LINKS.yearly);
});

test("withdrawal and cancellation during readiness cannot create an attributed or second checkout", async () => {
  const win = dom.window;
  saveConsent(win, { analytics: false, referral: true });
  const withdrawn = prepareCheckout(win, { plan: "monthly" });
  saveConsent(win, { analytics: false, referral: false });
  win.promotekit_referral = "late-vendor-id";
  assert.equal(await withdrawn, PLAN_LINKS.monthly);
  saveConsent(win, { analytics: false, referral: true });
  delete win.promotekit_referral;
  const controller = new AbortController();
  const cancelled = prepareCheckout(win, { plan: "monthly", signal: controller.signal });
  controller.abort();
  win.promotekit_referral = "too-late-vendor-id";
  assert.equal(await cancelled, null);
});

test("private routes and browser privacy signals prevent referral scripts and IDs even after opt-in", async () => {
  const win = dom.window;
  saveConsent(win, { analytics: true, referral: true });
  win.promotekit_referral = "real-vendor-id";
  for (const path of ["/thanks?s=secret", "/activate?sig=secret", "/account", "/partner", "/users/private-person"]) {
    win.history.replaceState({}, "", path);
    assert.equal(await prepareCheckout(win, { plan: "monthly" }), PLAN_LINKS.monthly);
    assert.equal(win.document.scripts.length, 0, path);
  }
  win.history.replaceState({}, "", "/buy?type=monthly");
  for (const [key, value] of [["globalPrivacyControl", true], ["doNotTrack", "1"]]) {
    Object.defineProperty(win.navigator, key, { configurable: true, value });
    assert.equal(await prepareCheckout(win, { plan: "monthly" }), PLAN_LINKS.monthly);
    assert.equal(win.document.scripts.length, 0);
    delete win.navigator[key];
  }
});

test("buy never navigates on mount; an opted-in click opens exactly one checkout when the ID arrives", async () => {
  const win = dom.window;
  const navigations = observeNavigation();
  saveConsent(win, { analytics: false, referral: true });
  const result = render(h(BuyPage, { plan: "monthly" }));
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
  assert.deepEqual(navigations, []);
  assert.equal(win.document.scripts.length, 0, "The checkout page does not start attribution itself before a click");
  const link = result.getByRole("link", { name: "Continue to Stripe" });
  fireEvent.click(link);
  fireEvent.click(link);
  assert.equal(link.getAttribute("aria-busy"), "true");
  assert.deepEqual(navigations, []);
  await act(async () => {
    win.promotekit_referral = "real-vendor-id";
    win.dispatchEvent(new win.CustomEvent(REFERRAL_STATUS_EVENT));
  });
  assert.equal(navigations.length, 1);
  assert.equal(new URL(navigations[0]).searchParams.get("client_reference_id"), "real-vendor-id");
});

test("the explicit clean fallback cancels pending attribution and leaves one usable Payment Link", async () => {
  const win = dom.window;
  const navigations = observeNavigation();
  saveConsent(win, { analytics: false, referral: true });
  const result = render(h(BuyPage, { plan: "yearly" }));
  fireEvent.click(result.getByRole("link", { name: "Continue to Stripe" }));
  const fallback = result.getByRole("link", { name: "Continue without a referral" });
  assert.equal(fallback.href, PLAN_LINKS.yearly);
  win.addEventListener("click", (event) => event.preventDefault(), { once: true });
  await act(async () => {
    fireEvent.click(fallback);
    win.promotekit_referral = "late-vendor-id";
    win.dispatchEvent(new win.CustomEvent(REFERRAL_STATUS_EVENT));
  });
  assert.deepEqual(navigations, []);
  assert.equal(result.getByRole("link", { name: "Continue to Stripe" }).getAttribute("aria-busy"), "false");
});
