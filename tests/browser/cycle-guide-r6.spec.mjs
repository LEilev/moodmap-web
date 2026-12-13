import { test, expect, dismissPrivacy, expectPageGeometry } from "./fixtures.mjs";

const path = "/learn/menstrual-cycle-phases-for-partners";

test("R6.1 scientific guide has all figures, references, study data and store links", async ({ page }) => {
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
  await expect(main.locator('#scientific-references li')).toHaveCount(31);
  const references = await main.locator('a[href^="#ref-"]').evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  for (const href of new Set(references)) await expect(main.locator(href)).toHaveCount(1);
  await expect(main.locator('a[href*="apps.apple.com"]')).toHaveCount(3);
  await expect(main.locator('a[href*="play.google.com"]')).toHaveCount(3);
  await expect(main).not.toContainText("Premium+");
  await expectPageGeometry(page);
});


test("R6.1 phase navigation, source numbers and current section indicator work", async ({ page }) => {
  await page.goto(path);
  await dismissPrivacy(page);
  const phaseNav = page.getByRole("navigation", { name: "Jump to a cycle window" });
  await expect(phaseNav.getByRole("link")).toHaveCount(6);
  await phaseNav.getByRole("link", { name: /^PMS/ }).click();
  await expect(page).toHaveURL(/#window-pms$/);
  await expect(page.locator("#window-pms")).toBeInViewport();
  const contents = page.getByRole("navigation", { name: "On this page" });
  await expect(contents.getByRole("link", { name: /The six cycle windows/ })).toHaveAttribute("aria-current", "location");
  const reference = page.locator("#ref-3");
  await expect(reference).toContainText("03");
  await page.locator('figure[data-cycle-figure="cocktail"] figcaption a[href="#ref-3"]').click();
  await expect(page).toHaveURL(/#ref-3$/);
  await expect(reference).toBeInViewport();
  await expect(contents.getByRole("link", { name: /Scientific references/ })).toHaveAttribute("aria-current", "location");
  await expect(page.getByRole("heading", { name: "The right knowledge. At the right time." })).toHaveCount(1);
  await expect(page.locator("#questions details")).toHaveCount(14);
  await expectPageGeometry(page);
});

test("R6.2 hormone examples link to their own references", async ({ page }) => {
  await page.goto(path);
  await dismissPrivacy(page);
  const examples = page.locator("#hormonal-cocktail p").filter({ hasText: "Cortisol is associated" });
  await expect(examples.locator('a[href^="#ref-"]')).toHaveCount(4);
  expect(await examples.locator('a[href^="#ref-"]').evaluateAll(links => links.map(link => link.getAttribute("href")))).toEqual(["#ref-4", "#ref-28", "#ref-5", "#ref-6"]);
});


test("R6.3 explains the value of daily guidance without adding store links", async ({ page }) => {
  await page.goto(path);
  await dismissPrivacy(page);
  const early = page.locator('#hormonal-cocktail aside');
  await expect(early.getByRole("heading", { name: "The right knowledge. At the right time." })).toBeVisible();
  await expect(early.locator("ul li")).toHaveCount(5);
  await expect(early).toContainText("Less research. Less guesswork. More understanding.");
  await expect(early.locator('[data-mm-placement="guide-hormonal-cocktail"] a')).toHaveCount(2);
  const product = page.locator('#support');
  await expect(product).toContainText("No daily research or symptom diary required.");
  await expect(product.locator('dl > div')).toHaveCount(5);
  await expect(page.locator('main [data-mm-placement="guide-end"] a')).toHaveCount(2);
  await expectPageGeometry(page);
});
