import { test, expect, events, dismissPrivacy } from "./fixtures.mjs";
import { PREVIEW_TEST } from "../../src/lib/guide-preview-test.mjs";

const guide = "/learn/support-partner-during-pms";
const preview = '[data-example-tabs="daily-pms"]';
const link = '#what-pms-can-feel-like [data-mm-placement="guide-preview"]';

test("no consent keeps the full example, with no test data or analytics", async ({ page, analyticsCalls }) => {
  await page.goto(guide);
  await dismissPrivacy(page);
  await expect(page.locator(preview)).toBeVisible();
  await expect(page.locator(link)).toHaveAttribute("href", PREVIEW_TEST ? "/pro#phase-pms" : "#download");
  expect(await page.evaluate(() => sessionStorage.getItem("mm_guide_preview_v1"))).toBeNull();
  expect(analyticsCalls).toHaveLength(0);
});

if (!PREVIEW_TEST) {
  test("normal rollout shows the example to everyone, even after analytics consent", async ({ page, analyticsCalls }) => {
    await page.goto(guide);
    await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
    await expect.poll(() => events(analyticsCalls, "page_view").length).toBe(1);
    await expect(page.locator(preview)).toBeVisible();
    expect(JSON.stringify(analyticsCalls)).not.toContain("guide_variant");
    expect(await page.evaluate(() => sessionStorage.getItem("mm_guide_preview_v1"))).toBeNull();
    await page.locator(link).click();
    await expect(page).toHaveURL(guide + "#download");
    await expect(page.locator("#download")).toBeInViewport();
  });
} else {
  for (const arm of ["A", "B"]) {
    test("opt-in preview test " + arm + " keeps the arm on Premium and store clicks", async ({ page, analyticsCalls }) => {
      await page.addInitScript(group => {
        const original = crypto.getRandomValues.bind(crypto);
        crypto.getRandomValues = array => array instanceof Uint8Array && array.length === 1
          ? array.fill(group === "A" ? 127 : 128) : original(array);
      }, arm);
      await page.goto(guide);
      await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
      await expect(page.locator("html")).toHaveAttribute("data-mm-preview", arm);
      await expect(page.locator(preview)).toBeVisible({ visible: arm === "B" });
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("data-mm-preview", arm);
      await page.locator(link).click();
      await expect(page).toHaveURL("/pro#phase-pms");
      await expect(page.locator("#phase-pms")).toBeChecked();
      await page.locator('main a[href*="apps.apple.com"]').first().click();
      await expect.poll(() => events(analyticsCalls, "store_click").length).toBe(1);
      for (const name of ["page_view", "premium_click", "store_click"]) {
        const hits = events(analyticsCalls, name);
        expect(hits.length).toBeGreaterThan(0);
        for (const [, , hit] of hits) expect(hit.guide_variant).toBe(arm);
      }
    });
  }
}
