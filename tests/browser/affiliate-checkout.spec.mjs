import { test, expect, dismissPrivacy } from "./fixtures.mjs";
import { CONSENT_KEY, CONSENT_VERSION, LEGACY_CONSENT_KEY } from "../../src/lib/site-consent.mjs";

const MONTHLY = "https://buy.stripe.com/aFabJ27zZgea0lgfzP3ks03";
const YEARLY = "https://buy.stripe.com/6oU5kE2fFgea2to2N33ks04";
const PROMOTEKIT_SCRIPT = "https://cdn.promotekit.com/promotekit.js";

async function interceptCheckout(page) {
  const requests = [];
  await page.route("https://buy.stripe.com/**", async (route) => {
    requests.push(route.request().url());
    await route.fulfill({ status: 200, contentType: "text/html", body: "<title>Checkout intercepted</title>" });
  });
  return requests;
}

async function optIntoReferral(page) {
  await page.getByRole("button", { name: "Choose", exact: true }).click();
  await page.getByRole("checkbox", { name: /Referral attribution/ }).check();
  await page.getByRole("button", { name: "Save choices", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your privacy choices" })).toBeHidden();
  await expect(page.locator("#mm-promotekit")).toHaveCount(1);
  await expect(page.locator("#mm-ga4")).toHaveCount(0);
}

test("affiliate entry sanitizes old parameters and waits for an explicit clean-checkout click", async ({ page }) => {
  const checkouts = await interceptCheckout(page);
  const response = await page.goto("/go/monthly?via=creator_7&pk_referral=untrusted-id&email=private%40example.invalid&sig=secret");
  await expect(page).toHaveURL("http://127.0.0.1:4173/buy?type=monthly&via=creator_7");
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(response.headers()["referrer-policy"]).toBe("no-referrer");
  await expect(page.getByRole("heading", { name: "Premium+ monthly", exact: true })).toBeVisible();
  await dismissPrivacy(page);
  await expect(page.locator("#mm-promotekit")).toHaveCount(0);
  // The previous implementation redirected after a timer. Advance past that
  // interval only after hydration, without waiting for a real external request.
  await page.clock.install();
  await page.clock.fastForward(4000);
  expect(checkouts).toHaveLength(0);
  await expect(page).toHaveURL("http://127.0.0.1:4173/buy?type=monthly&via=creator_7");
  const checkout = page.getByRole("link", { name: "Continue to Stripe", exact: true });
  await expect(checkout).toHaveAttribute("href", MONTHLY);
  await checkout.click();
  await expect(page).toHaveURL(MONTHLY);
  expect(checkouts).toEqual([MONTHLY]);
});

test("new referral opt-in waits for an actual ID before opening one attributed checkout", async ({ page }) => {
  const checkouts = await interceptCheckout(page);
  const stashRequests = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/pk-stash") stashRequests.push(request.url());
  });
  await page.route(PROMOTEKIT_SCRIPT, (route) => route.fulfill({
    status: 200, contentType: "application/javascript", body: "/* The test supplies an ID after checkout is clicked. */",
  }));
  await page.goto("/go/yearly?via=creator_7");
  await optIntoReferral(page);
  await expect(page.locator("#mm-promotekit")).toHaveAttribute("data-mm-state", "loaded");
  expect(checkouts).toHaveLength(0);
  await page.getByRole("link", { name: "Continue to Stripe", exact: true }).click();
  await expect(page.locator(".mm-handoff-primary")).toHaveAttribute("aria-busy", "true");
  expect(checkouts).toHaveLength(0);
  await page.evaluate(() => { window.promotekit_referral = "browser-vendor-id_123"; });
  const expected = `${YEARLY}?client_reference_id=browser-vendor-id_123`;
  await expect(page).toHaveURL(expected);
  expect(checkouts).toEqual([expected]);
  expect(stashRequests).toHaveLength(0);
});

for (const state of ["script error", "missing ID"]) {
  test(`an opted-in ${state} still opens clean checkout after the user continues`, async ({ page }) => {
    const checkouts = await interceptCheckout(page);
    await page.route(PROMOTEKIT_SCRIPT, (route) => state === "script error"
      ? route.abort("blockedbyclient")
      : route.fulfill({ status: 200, contentType: "application/javascript", body: "/* No referral ID is available. */" }));
    await page.goto("/go/monthly?via=creator_7");
    await optIntoReferral(page);
    await expect(page.locator("#mm-promotekit")).toHaveAttribute("data-mm-state", state === "script error" ? "error" : "loaded");
    expect(checkouts).toHaveLength(0);
    await page.getByRole("link", { name: "Continue to Stripe", exact: true }).click();
    await expect(page).toHaveURL(MONTHLY);
    expect(checkouts).toEqual([MONTHLY]);
  });
}

test("historical opt-in preserves Analytics while keeping reopened referrals off", async ({ page }) => {
  await page.addInitScript(({ legacyKey }) => {
    localStorage.setItem(legacyKey, JSON.stringify({ version: 1, analytics: true, referral: true, updatedAt: Date.now() - 10000 }));
    window.promotekit_referral = "historical-vendor-id";
  }, { legacyKey: LEGACY_CONSENT_KEY });
  await page.goto("/go/yearly?via=creator_7");
  await expect(page.locator("#mm-ga4")).toHaveCount(1);
  await expect(page.locator("#mm-promotekit")).toHaveCount(0);
  const choice = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), CONSENT_KEY);
  expect(choice).toMatchObject({ version: CONSENT_VERSION, analytics: true, referral: false });
  expect(await page.evaluate((key) => localStorage.getItem(key), LEGACY_CONSENT_KEY)).toBeNull();
  expect(await page.evaluate(() => window.promotekit_referral)).toBeUndefined();
  await expect(page.getByRole("link", { name: "Continue to Stripe", exact: true })).toHaveAttribute("href", YEARLY);
});
