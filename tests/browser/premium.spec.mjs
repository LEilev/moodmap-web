import { test, expect, dismissPrivacy, expectPageGeometry } from "./fixtures.mjs";
import { PRODUCT } from "../../src/lib/product.js";

test("Premium compares plans and links to both official stores", async ({ page }) => {
  await page.goto("/pro");
  await dismissPrivacy(page);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", PRODUCT.siteUrl + "/pro");
  const main = page.getByRole("main");
  const table = main.getByRole("table");
  await expect(table).toBeVisible();
  for (const name of ["Free", "Premium"]) {
    await expect(table.getByRole("columnheader", { name, exact: true })).toBeVisible();
  }
  await expect(main).toContainText(/\b94\b/, { useInnerText: true });
  await expect(main).toContainText(/\bScience\b/i, { useInnerText: true });
  await expect(main.locator("#download")).toBeVisible();
  for (const placement of ["pro-hero", "pro-end"]) {
    const stores = main.locator(`[data-mm-placement="${placement}"]`);
    await expect(stores).toHaveAttribute("data-mm-context", "/pro");
    for (const url of [PRODUCT.appStoreUrl, PRODUCT.playStoreUrl]) {
      await expect(stores.locator(`a[href="${url}"]`)).toBeVisible();
    }
  }
  await expectPageGeometry(page);
});

test.describe("Premium without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("keyboard switches the Day 1 preview and opens all four move categories", async ({ page }) => {
    await page.goto("/pro");
    await page.evaluate(() => document.fonts.ready);
    const demo = page.locator("fieldset[data-plan-demo]");
    const free = demo.getByRole("radio", { name: "Free", exact: true });
    const premium = demo.getByRole("radio", { name: "Premium", exact: true });
    const hook = demo.getByText("Hormones low. Cramps up.");
    const tip = demo.getByText("Bring her the heat pack. Sit down beside her.");
    await expect(premium).toBeChecked();
    await expect(hook).toBeVisible();
    await expect(tip).toBeVisible();
    const initial = await demo.boundingBox();
    await premium.press("ArrowLeft");
    await expect(free).toBeChecked();
    await expect(free).toBeFocused();
    const focusedLabel = demo.locator("input:focus-visible + label, label:has(input:focus-visible)");
    await expect(focusedLabel).toBeVisible();
    await expect(focusedLabel).toContainText("Free");
    await expect(hook).toBeVisible();
    await expect(tip).toBeHidden();
    expect(Math.abs((await demo.boundingBox()).height - initial.height)).toBeLessThanOrEqual(1);
    await free.press("ArrowRight");
    await expect(premium).toBeChecked();
    await expect(focusedLabel).toContainText("Premium");
    await expect(tip).toBeVisible();

    const moves = page.locator("section#moves details");
    await expect(moves).toHaveCount(4);
    for (const move of await moves.all()) {
      const summary = move.locator("summary");
      if (!(await move.evaluate((el) => el.open))) await summary.press("Enter");
      await expect(move).toHaveAttribute("open", "");
      await summary.press("Enter");
      await expect(move).not.toHaveAttribute("open", "");
    }
    await expectPageGeometry(page);
  });
});
