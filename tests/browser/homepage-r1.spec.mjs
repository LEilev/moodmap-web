import { test, expect, dismissPrivacy, expectPageGeometry, events } from "./fixtures.mjs";

const heroPlacement = '[data-mm-placement="home-hero"]';
const endPlacement = '[data-mm-placement="home-end"].mm-store-row';

test("Homepage R1 renders its product preview, primary metadata, science links and store controls", async ({ page }) => {
  await page.goto("/");
  await dismissPrivacy(page);
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toContainText(/Understand\s*her cycle\.\s*Show up better\./);
  await expect(page).toHaveTitle("MoodMap – Menstrual Cycle App for Men");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://moodmap-app.com/");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /period tracker for men/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "MoodMap – Menstrual Cycle App for Men");
  await expect(main.locator('[data-home-preview="illustrative"]')).toContainText("Not an app screenshot or a prediction");
  await expect(main.locator("#inside-moodmap article")).toHaveCount(6);
  await expect(main.locator("#command-deck article")).toHaveCount(4);
  for (const [path, count] of [["/learn/menstrual-cycle-phases-for-partners", "31 references"], ["/learn/period-tracking-for-men", "6 references"]]) {
    const card = main.locator("#science article").filter({ has: page.locator(`a[href="${path}"]`) });
    await expect(card).toHaveCount(1);
    await expect(card).toContainText(count);
  }
  for (const placement of [heroPlacement, endPlacement]) {
    await expect(main.locator(placement).locator('a[href*="apps.apple.com"]')).toHaveCount(1);
    await expect(main.locator(placement).locator('a[href*="play.google.com"]')).toHaveCount(1);
  }
  const schema = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) => nodes.map((node) => JSON.parse(node.textContent)).find((item) => item["@type"] === "MobileApplication"));
  expect(schema.name).toBe("MoodMap: Relationship Timing");
  expect(schema.operatingSystem).toBe("iOS, Android");
  await expectPageGeometry(page);
});

test("Homepage FAQ is keyboard usable and enlarged text fits at phone width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await dismissPrivacy(page);
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  const questions = page.locator("#questions details");
  await expect(questions).toHaveCount(3);
  for (const question of await questions.all()) {
    const summary = question.locator("summary");
    await summary.focus();
    await summary.press("Enter");
    await expect(question).toHaveAttribute("open", "");
    await expect(question.locator("p")).toBeVisible();
  }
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
