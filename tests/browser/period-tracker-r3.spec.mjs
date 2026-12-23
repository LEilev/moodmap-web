import { test, expect, expectRadioFocus, dismissPrivacy, expectPageGeometry, events, waitForGuideFonts } from "./fixtures.mjs";

const path = "/learn/period-tracking-for-men";
const intro = '[data-mm-placement="guide-intro"]';
const apple = "https://apps.apple.com/app/id6746102626";
const android = "https://play.google.com/store/apps/details?id=com.eilev.moodmapnextgen";

async function expectIntroLinks(page) {
  await waitForGuideFonts(page);
  const links = page.locator(intro).getByRole("link");
  await expect(links).toHaveCount(2);
  for (const link of await links.all()) {
    await expect(link).toBeVisible();
    await expect(link).toBeInViewport({ ratio: 0.99 });
  }
}

test("Guide 2 R4 renders the query-focused article and its matching structured data", async ({ page }) => {
  await page.goto(path);
  await dismissPrivacy(page);
  const main = page.locator("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Period Tracker for Men");
  await expect(page).toHaveTitle("Free Period Tracker for Men | MoodMap");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://moodmap-app.com${path}`);
  await expect(main.locator("header time")).toHaveAttribute("datetime", "2026-12-23");
  await expectIntroLinks(page);
  await expect(main.locator("#get-started ol li")).toHaveCount(3);
  for (const target of ["best-period-tracking-apps-for-men", "moodmap-vs-flo-for-partners"]) {
    await expect(main.locator(`#choose-tracker a[href^="/learn/${target}"]`)).toBeVisible();
  }
  await expect(main.locator("#update-a-date")).toBeVisible();
  await expect(main.locator("#free-premium ul").first()).toContainText("Hormones");
  const comparison = main.locator("#free-premium details");
  await comparison.locator("summary").click();
  await expect(comparison.locator("ul").last()).toBeVisible();
  await expect(comparison.locator("ul").last()).toContainText("Cycle and Risk alerts");
  await expect(main.locator("#examples h2")).toHaveText("What does a free daily Move look like?");
  await expect(main.locator("#examples h3")).toHaveText(["Day 27 · A quieter date", "Day 8 · The photo she wanted down"]);
  await expect(main.locator("#date-at-home")).toContainText("Free Move · Bring the date home.");
  await expect(main.locator("#date-at-home")).toContainText("WHY");
  await expect(main.locator("#examples")).not.toContainText("Premium");
  await expect(main.locator("#daily-guidance fieldset")).toHaveCount(1);
  await expect(main.locator("#free-premium")).toContainText("Remember for next PMS");
  await expect(main.locator("#free-premium")).toContainText("Remember for next time");
  await expect(main.locator('#examples a[href="#ref-7"]')).toHaveCount(0);
  await expect(main.locator('#sample-chocolate a[href="#ref-7"]')).toHaveCount(1);
  await expect(main.locator("#ref-7")).toContainText("Tucker");
  const references = main.locator("#scientific-references li a");
  await expect(references).toHaveCount(7);
  await expect(main.locator("#questions details")).toHaveCount(13);
  const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((elements) => elements.map((element) => JSON.parse(element.textContent)));
  const article = schemas.find((schema) => schema["@type"] === "Article" && schema.url.endsWith(path));
  expect(article.headline).toBe("Period Tracker for Men");
  expect(article.dateModified).toBe("2026-12-23");
  expect(article.citation.map((ref) => ref.url)).toEqual(await references.evaluateAll((links) => links.map((link) => link.href)));
  const faq = schemas.find((schema) => schema["@type"] === "FAQPage");
  expect(faq.mainEntity).toHaveLength(13);
  for (const [index, question] of faq.mainEntity.entries()) {
    const details = main.locator("#questions details").nth(index);
    await expect(details.locator("summary")).toHaveText(question.name);
    expect(await details.locator("p").textContent()).toBe(question.acceptedAnswer.text);
  }
  for (const placement of ["guide-intro", "guide-inline", "guide-end"]) {
    const cta = main.locator(`[data-mm-placement="${placement}"]`);
    await expect(cta).toHaveAttribute("data-mm-context", path);
    expect(await cta.locator("a").evaluateAll((links) => links.map((link) => link.href))).toEqual([apple, android]);
  }
  const ids = await main.locator("[id]").evaluateAll((nodes) => nodes.map((node) => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  const targets = await main.locator('a[href^="#"]').evaluateAll((links) => links.map((link) => link.hash.slice(1)));
  expect(targets.filter((target) => !ids.includes(target))).toEqual([]);
  await expectPageGeometry(page);
});

test("Preview switches by keyboard without sharing or saving the selection", async ({ page, analyticsCalls }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(path);
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  await expect.poll(() => events(analyticsCalls, "page_view").length).toBe(1);
  await expectIntroLinks(page);
  const dateBounds = await page.locator("#date-at-home").boundingBox();
  const firstStore = await page.locator(intro + " a").first().boundingBox();
  expect(dateBounds.y + dateBounds.height).toBeLessThanOrEqual(560);
  expect(firstStore.y).toBeGreaterThan(dateBounds.y + dateBounds.height);
  expect(firstStore.y + firstStore.height).toBeLessThanOrEqual(660);
  const preview = page.getByRole("group", { name: "Explore three example days in MoodMap" });
  const controls = preview.getByRole("radio");
  await expect(controls).toHaveCount(3);
  await expect(preview.locator("input:not([type=radio]), textarea, form")).toHaveCount(0);
  const snapshot = () => page.evaluate(() => ({
    url: location.href, local: { ...localStorage }, session: { ...sessionStorage }, cookies: document.cookie,
    events: window.dataLayer.filter((item) => item[0] === "event").map((item) => item[1]),
  }));
  await preview.scrollIntoViewIfNeeded();
  const before = await snapshot();
  const requests = [];
  page.on("request", (request) => {
    if (request.method() !== "GET" || /guide-example|sample-|chocolate|warmth|day%208/i.test(request.url())) requests.push(request.url());
  });
  const visible = preview.locator("[data-preview]:visible");
  await expect(controls.first()).toBeChecked();
  await expect(visible).toContainText("Premium tip");
  await expect(visible).toContainText("Finish her chocolate? Replace it before she's home.");
  await controls.first().focus();
  await controls.first().press("ArrowRight");
  await expectRadioFocus(controls.nth(1));
  await expect(controls.nth(1)).toBeChecked();
  await expect(visible).toContainText("Bring her the heat pack. Sit down beside her.");
  await controls.nth(1).press("ArrowRight");
  await expectRadioFocus(controls.last());
  await expect(controls.last()).toBeChecked();
  await expect(visible).toContainText("If she's let it go, let the last word go with it.");
  await expect(visible).toContainText("Premium tip");
  await expect(controls.last()).toHaveAccessibleName(/Day 8.*Follicular/);
  await expect(controls.last()).toHaveAttribute("aria-describedby", await visible.getAttribute("id"));
  expect(await snapshot()).toEqual(before);
  expect(requests).toEqual([]);

  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  for (const detail of await page.locator("#questions details").all()) await detail.locator("summary").click();
  await expectPageGeometry(page);
  for (const radio of await controls.all()) {
    const bounds = await radio.boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(391);
  }
});

test.describe("Guide 2 without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  test("all three examples, FAQ and direct store links work without a client script", async ({ page }) => {
    await page.goto(path);
    await expectIntroLinks(page);
    const sample = page.locator("main fieldset");
    for (const [label, art] of [[/Day 1/, "warmth"], [/Day 8/, "talk"], [/PMS/, "chocolate"]]) {
      await sample.getByRole("radio", { name: label }).check();
      await expect(sample.locator("[data-preview]:visible")).toHaveAttribute("data-preview", art);
    }
    const answer = page.locator("#questions details").filter({ hasText: "What do I get with MoodMap for free?" });
    await answer.locator("summary").click();
    await expect(answer.locator("p")).toBeVisible();
    await expect(answer.locator("p")).toContainText("94 Science questions");
    await expectPageGeometry(page);
  });
});
