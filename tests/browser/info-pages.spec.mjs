import { test, expect, dismissPrivacy, expectPageGeometry } from "./fixtures.mjs";

test("About introduces the app and preserves incoming editorial links", async ({ page }) => {
  await page.goto("/about#maker");
  await dismissPrivacy(page);
  await expect(page.locator("#maker #editorial")).toBeVisible();
  await expect(page.locator("main a.store-btn")).toHaveCount(2);
  await expect(page.locator("main address, a[href^='tel:']")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/independent app by|maker and publisher/i);
  const metadata = await page.locator("script[type='application/ld+json']").allTextContents();
  expect(metadata.some(text => JSON.parse(text)["@type"] === "AboutPage")).toBe(true);
  expect(metadata.join("")).not.toMatch(/"founder"|"Person"|"telephone"/i);
});

test("Support offers email first and one expandable business contact", async ({ page }) => {
  await page.goto("/support.html");
  await expect(page).toHaveURL(/\/support$/);
  await dismissPrivacy(page);
  await expect(page.locator("main a").first()).toHaveAttribute("href", "mailto:support@moodmap-app.com");
  await expect(page.locator("a[href^='tel:']")).toHaveCount(1);
  const phone = page.locator("[data-nosnippet] #contact-details address a[href^='tel:']");
  await expect(phone).toHaveCount(1);
  await expect(phone).toBeHidden();
  const contact = page.locator("#contact-details summary");
  await contact.press("Enter");
  await expect(phone).toBeVisible();
  await contact.press("Space");
  await expect(phone).toBeHidden();
  await page.locator("#support-billing + details summary").click();
  await expect(page.locator("main a[href='/account']").first()).toBeVisible();
  await page.locator("#app-terms summary").click();
  await expect(page.locator("#app-terms dl")).toContainText("Command Deck");
});

for (const route of ["/about", "/support"]) {
  test(route + " responds to text size, viewport and motion settings", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(route);
    await dismissPrivacy(page);
    await page.evaluate(() => document.fonts.ready);
    const control = page.getByRole("checkbox", { name: "Pause illustration animation" });
    const art = page.locator("main header div[aria-hidden='true'] > div").first();
    await expect(art).toHaveCSS("animation-iteration-count", "infinite");
    await control.press("Space");
    await expect(art).toHaveCSS("animation-play-state", "paused");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(art).toHaveCSS("animation-name", "none");
    await page.locator("main details").evaluateAll(items => items.forEach(d => { d.open = true; }));
    for (const width of [320, 390, 820, 1440]) {
      await page.setViewportSize({ width, height: 860 });
      await expectPageGeometry(page);
    }
    await page.setViewportSize({ width: 640, height: 820 });
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await expectPageGeometry(page);
  });
}

test.describe("basic help without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("help answers and business details remain available", async ({ page }) => {
    await page.goto("/support");
    await page.locator("#app-terms summary").click();
    await expect(page.locator("#app-terms dl")).toBeVisible();
    await page.locator("#contact-details summary").click();
    await expect(page.locator("#contact-details address")).toBeVisible();
  });
});
