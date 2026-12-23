import { test, expect, events, expectPageGeometry } from "./fixtures.mjs";
import { GUIDE_STORE_PLACEMENT } from "../../src/lib/guide-store-placement.mjs";

const cases = [
  { path: "/learn/best-period-tracking-apps-for-men", placement: "best-after-table", after: "#compare > table" },
  { path: "/learn/track-period-without-sharing-an-app", placement: "solo-after-setup", after: "#choose-a-setup > p:nth-of-type(2)" },
];

test.describe("Earlier guide downloads without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 820 } });
  test("the chosen guide keeps both stores usable and only the end owns #download", async ({ page }) => {
    for (const { path, placement, after } of cases) {
      await page.goto(path);
      await expect(page.locator("#download")).toHaveCount(1);
      await expect(page.locator('#download[data-mm-placement="guide-end"] a')).toHaveCount(2);
      const enabled = placement === GUIDE_STORE_PLACEMENT;
      await expect(page.locator('[data-mm-placement="best-after-table"], [data-mm-placement="solo-after-setup"]')).toHaveCount(enabled ? 1 : 0);
      if (enabled) {
        const row = page.locator(`${after} + div [data-mm-placement="${placement}"]`);
        await expect(row).toHaveAttribute("data-mm-context", path);
        await expect(row.getByRole("link", { name: /App Store/ })).toHaveAttribute("href", /\/id6746102626$/);
        await expect(row.getByRole("link", { name: /Google Play/ })).toHaveAttribute("href", /[?&]id=com\.eilev\.moodmapnextgen$/);
        await expect(row.locator("p")).toHaveCSS("font-style", "normal");
      }
      await expectPageGeometry(page);
    }
  });
});

const active = cases.find(({ placement }) => placement === GUIDE_STORE_PLACEMENT);
if (active) {
  test("an opted-in earlier guide click signals the correct placement once", async ({ page, analyticsCalls }) => {
    await page.goto(active.path);
    await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
    await expect.poll(() => events(analyticsCalls, "page_view").length).toBe(1);
    const row = page.locator(`[data-mm-placement="${active.placement}"]`);
    await row.getByRole("link", { name: /Google Play/ }).click();
    await expect.poll(() => events(analyticsCalls, "store_click").length).toBe(1);
    expect(events(analyticsCalls, "store_click")[0][2]).toMatchObject({
      content_path: active.path, placement: active.placement, platform: "android",
    });
  });
}
