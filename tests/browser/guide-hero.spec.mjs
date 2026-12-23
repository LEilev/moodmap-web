import { expect, test, waitForGuideFonts } from "./fixtures.mjs";

const artwork = "main header [data-art] img";

for (const [slug, src] of [
  ["luteal-phase-relationships", "/premium/pms.webp"],
  ["understanding-her-hormones", "/premium/pms.webp"],
  ["hormones-attraction-and-intimacy", "/premium/ovulation.webp"],
  ["moodmap-vs-duosync", "/home/little-closer.webp"],
]) {
  test(`${slug} reserves the hero and reveals the circle with the illustration`, async ({ page }) => {
    let release;
    const pending = new Promise(resolve => { release = resolve; });
    await page.route("**" + src, async route => {
      await pending;
      await route.continue();
    });
    const image = page.locator(artwork);
    const circle = () => image.evaluate(img => getComputedStyle(img.parentElement, "::before").content);
    const height = () => image.evaluate(img => img.parentElement.offsetHeight);
    let reserved;
    try {
      await page.goto("/learn/" + slug, { waitUntil: "domcontentloaded" });
      await waitForGuideFonts(page);
      await expect(image).toHaveAttribute("src", src);
      await expect(image).toHaveAttribute("fetchpriority", "high");
      await expect(image).not.toHaveAttribute("loading", "lazy");
      await expect(image).toBeHidden();
      expect(await circle()).toBe("none");
      reserved = await height();
      expect(reserved).toBeGreaterThan(0);
    } finally {
      release();
    }
    await expect(image).toBeVisible();
    expect(await image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    expect(await circle()).not.toBe("none");
    expect(await height()).toBe(reserved);
  });
}

test.describe("Hero without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("PMS guide loads six compact illustrations without a separate hero", async ({ page }) => {
    await page.goto("/learn/support-partner-during-pms");
    await expect(page.locator("main header h1")).toContainText("How to support her during PMS");
    const art = page.locator("#pms-examples label img");
    await expect(art).toHaveCount(6);
    for (const img of await art.all()) {
      await expect(img).toBeVisible();
      await expect(img).toHaveAttribute("alt", "");
      await expect.poll(() => img.evaluate(node => node.naturalWidth)).toBe(72);
    }
  });

  test("the illustration is visible without hydration", async ({ page }) => {
    await page.goto("/learn/luteal-phase-relationships");
    await expect(page.locator(artwork)).toBeVisible();
  });
});
