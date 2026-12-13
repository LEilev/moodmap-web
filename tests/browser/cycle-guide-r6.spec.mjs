import { test, expect, dismissPrivacy, expectPageGeometry } from "./fixtures.mjs";

const path = "/learn/menstrual-cycle-phases-for-partners";

test("R6 scientific guide has all figures, references, study data and store links", async ({ page }) => {
  await page.goto(path);
  await dismissPrivacy(page);
  const main = page.locator("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Menstrual cycle phases for partners");
  await expect(main.locator("figure[data-cycle-figure]")).toHaveCount(6);
  for (const image of await main.locator("figure[data-cycle-figure] img").all()) {
    // Lazy-loaded SVGs become available when visible. A hidden desktop chart
    // on mobile is covered by the readable mobile cards and native table.
    if (!(await image.isVisible())) continue;
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  }
  const details = main.locator('figure[data-cycle-figure="cocktail"] details');
  await details.locator("summary").click();
  await expect(details.locator("tbody tr")).toHaveCount(7);
  await expect(details.locator("tbody tr").nth(5)).toContainText("39.2");
  await expectPageGeometry(page);
  await details.locator("summary").click();
  await expect(main.locator('#scientific-references li')).toHaveCount(28);
  const references = await main.locator('a[href^="#ref-"]').evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  for (const href of new Set(references)) await expect(main.locator(href)).toHaveCount(1);
  await expect(main.locator('a[href*="apps.apple.com"]')).toHaveCount(2);
  await expect(main.locator('a[href*="play.google.com"]')).toHaveCount(2);
  await expect(main).not.toContainText("Premium+");
  await expectPageGeometry(page);
});
