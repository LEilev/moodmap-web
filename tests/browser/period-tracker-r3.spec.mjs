import { test, expect, dismissPrivacy, expectPageGeometry } from "./fixtures.mjs";

const path = "/learn/period-tracking-for-men";

test("Guide 2 R3 renders the query-focused article and its matching structured data", async ({ page }) => {
  await page.goto(path);
  await dismissPrivacy(page);
  const main = page.locator("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Period Tracker for Men");
  await expect(page).toHaveTitle(/Period Tracker for Men.*Boyfriends & Husbands.*MoodMap/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://moodmap-app.com${path}`);
  await expect(main.locator("figure[data-tracker-figure]")).toHaveCount(3);
  await expect(main.locator("#scientific-references li")).toHaveCount(6);
  await expect(main.locator("#questions details")).toHaveCount(11);
  const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((elements) => elements.map((element) => JSON.parse(element.textContent)));
  const article = schemas.find((schema) => schema["@type"] === "Article" && schema.url.endsWith("/period-tracking-for-men"));
  expect(article.headline).toBe("Period Tracker for Men");
  expect(article.citation).toHaveLength(6);
  const faq = schemas.find((schema) => schema["@type"] === "FAQPage");
  expect(faq.mainEntity).toHaveLength(11);
  for (const [index, question] of faq.mainEntity.entries()) {
    const details = main.locator("#questions details").nth(index);
    await expect(details.locator("summary")).toHaveText(question.name);
    expect(await details.locator("p").textContent()).toBe(question.acceptedAnswer.text);
  }
  for (const placement of ["guide-intro", "guide-inline", "guide-end"]) {
    const cta = main.locator(`[data-mm-placement="${placement}"]`);
    await expect(cta.locator('a[href*="apps.apple.com"]')).toHaveCount(1);
    await expect(cta.locator('a[href*="play.google.com"]')).toHaveCount(1);
  }
  await expectPageGeometry(page);
});

test("Guide 2 cycle-day example supports keyboard changes and enlarged mobile text", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(path);
  await dismissPrivacy(page);
  const figure = page.locator('[data-tracker-figure="cycle-day"]');
  const slider = figure.getByRole("slider", { name: "Days since her period started" });
  const output = figure.locator("output");
  await expect(output).toHaveText("Day 8");
  await slider.focus();
  await slider.fill("0");
  await expect(output).toHaveText("Day 1");
  await slider.press("ArrowRight");
  await expect(output).toHaveText("Day 2");
  await slider.fill("27");
  await expect(output).toHaveText("Day 28");
  await expect(figure.locator('[data-selected="true"]')).toHaveText("28");
  await expect(slider).toHaveAttribute("aria-valuetext", "27 elapsed days, cycle day 28");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  for (const detail of await page.locator("#questions details").all()) await detail.locator("summary").click();
  await expectPageGeometry(page);
  const sliderBounds = await slider.boundingBox();
  expect(sliderBounds.x).toBeGreaterThanOrEqual(0);
  expect(sliderBounds.x + sliderBounds.width).toBeLessThanOrEqual(391);
});
