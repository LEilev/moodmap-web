import { test, expect, dismissPrivacy, expectPageGeometry, events } from "./fixtures.mjs";
import { HOME_METADATA } from "../../src/lib/product.js";

// Keep this filename so installing R2 replaces the old R1 browser checks.
const heroPlacement = '[data-mm-placement="home-hero"].mm-store-row';
const endPlacement = '[data-mm-placement="home-end"].mm-store-row';
const appleDestination = "https://apps.apple.com/app/id6746102626";
const androidDestination = "https://play.google.com/store/apps/details?id=com.eilev.moodmapnextgen";

test("Homepage R2 keeps a compact daily example, accurate metadata and both download paths", async ({ page }) => {
  await page.goto("/");
  await dismissPrivacy(page);
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(main.getByRole("heading", { level: 1 })).toContainText(/Understand\s*her cycle\.\s*Show up better\./);
  expect(await main.locator("section").count()).toBeLessThanOrEqual(6);
  await expect(main.locator("details")).toHaveCount(0);
  await expect(main.locator("#how-it-works ol > li")).toHaveCount(3);
  const example = main.locator('[data-home-preview="illustrative"]');
  await expect(example).toHaveCount(1);
  await expect(example).toContainText(/illustrative example, not an app screenshot or a prediction/i);
  await expect(example.locator("svg")).toHaveCount(0);
  for (const lane of ["PLAN", "READ", "BOND", "SELF"]) {
    await expect(main.getByText(lane, { exact: true })).toHaveCount(1);
  }

  await expect(page).toHaveTitle(HOME_METADATA.title);
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(new URL(canonical).href).toBe("https://moodmap-app.com/");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", HOME_METADATA.description);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", HOME_METADATA.title);
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", HOME_METADATA.description);
  for (const placement of [heroPlacement, endPlacement]) {
    const row = main.locator(placement);
    await expect(row.getByRole("link")).toHaveCount(2);
    await expect(row.getByRole("link", { name: /App Store\s*Download for iPhone/ })).toHaveAttribute("href", appleDestination);
    await expect(row.getByRole("link", { name: /Google Play\s*Get on Google Play/ })).toHaveAttribute("href", androidDestination);
  }
  const schema = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) => nodes.map((node) => JSON.parse(node.textContent)).find((item) => item["@type"] === "MobileApplication"));
  expect(schema.name).toBe("MoodMap: Relationship Timing");
  expect(schema.operatingSystem).toBe("iOS, Android");
  expect(schema).not.toHaveProperty("aggregateRating");
  await expectPageGeometry(page);
});

test("Phone download controls remain above privacy choices and work with keyboard and enlarged text", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const privacyHeading = page.getByRole("heading", { name: "Your privacy choices", exact: true });
  await expect(privacyHeading).toBeVisible();
  const storeControls = page.locator(heroPlacement).getByRole("link");
  const definition = page.getByRole("main").locator("p").filter({ hasText: /^MoodMap is a period tracker for men/ });
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    for (const element of [definition, ...await storeControls.all()]) {
      await expect(element).toBeInViewport({ ratio: 1 });
    }
    const unobscured = await definition.evaluate((paragraph) => {
      const panel = document.querySelector(".mm-privacy-panel");
      const bottom = Math.min(window.innerHeight, panel.getBoundingClientRect().top);
      const links = Array.from(document.querySelectorAll('[data-mm-placement="home-hero"].mm-store-row a'));
      return [paragraph, ...links].every((element) => element.getBoundingClientRect().bottom <= bottom);
    });
    expect(unobscured, "the full product explanation and both downloads must fit above privacy choices at " + viewport.width + " × " + viewport.height).toBe(true);
  }

  await page.getByRole("button", { name: "Choose", exact: true }).click();
  const privacyPanel = page.getByRole("region", { name: "Your privacy choices", exact: true });
  await expect(privacyPanel).toContainText("Optional analytics help improve MoodMap. Optional referral tracking helps credit the partner who shared a link.");
  const trackingOptions = privacyPanel.getByRole("checkbox");
  await expect(trackingOptions).toHaveCount(2);
  for (const option of await trackingOptions.all()) await expect(option).not.toBeChecked();

  const essentialOnly = page.getByRole("button", { name: "Essential only", exact: true });
  await essentialOnly.focus();
  await essentialOnly.press("Enter");
  await expect(privacyHeading).toBeHidden();
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  const iphone = storeControls.nth(0);
  const android = storeControls.nth(1);
  await iphone.focus();
  await expect(iphone).toBeFocused();
  await iphone.press("Tab");
  await expect(android).toBeFocused();
  const outline = await android.evaluate((link) => {
    const style = getComputedStyle(link);
    return style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0;
  });
  expect(outline, "keyboard focus should have a visible outline").toBe(true);
  await android.press("Tab");
  await expect(page.getByRole("link", { name: "Full setup guide", exact: true })).toBeFocused();
  await expectPageGeometry(page);
});

test("Homepage final store click preserves consented placement and platform attribution", async ({ page, analyticsCalls }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  await expect.poll(() => events(analyticsCalls, "page_view").length).toBe(1);
  await page.locator(endPlacement).locator('a[href*="play.google.com"]').click();
  await expect.poll(() => events(analyticsCalls, "store_click").length).toBe(1);
  expect(events(analyticsCalls, "store_click")[0][2]).toMatchObject({ platform: "android", placement: "home-end", content_path: "/", page_path: "/" });
});
