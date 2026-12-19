import { test, expect, GUIDE_PATHS, TOP_GUIDES, dismissPrivacy, expectPageGeometry, waitForGuideFonts } from "./fixtures.mjs";

const site = "https://moodmap-app.com";
const guideLinks = (page) => page.locator('main a[href^="/learn/"], main a[href="/intelligence"]');

test.describe("Guide index without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("all thirteen visible guides and their collection have the same order", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/learn");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", site + "/learn");
    const links = guideLinks(page);
    const paths = await links.evaluateAll((nodes) => nodes.map((a) => a.getAttribute("href")));
    expect(paths).toHaveLength(13);
    expect(paths).toEqual(GUIDE_PATHS);
    await expect(page.locator("main section h2")).toHaveText(["The essentials", "Everyday support", "Help him understand", "Choosing an app", "Cycle timing"]);
    expect(paths.slice(0, TOP_GUIDES.length)).toEqual(TOP_GUIDES);

    const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
      scripts.map((script) => JSON.parse(script.textContent)));
    const collection = schemas.find((schema) => schema["@type"] === "CollectionPage");
    expect(collection.url).toBe(site + "/learn");
    expect(collection.description).toBe(await page.locator('meta[name="description"]').getAttribute("content"));
    const list = collection.mainEntity;
    expect(list["@type"]).toBe("ItemList");
    expect(list.numberOfItems).toBe(paths.length);
    expect(list.itemListElement).toHaveLength(paths.length);
    for (const [index, entry] of list.itemListElement.entries()) {
      const link = links.nth(index);
      const item = entry.item ?? entry;
      expect(entry["@type"]).toBe("ListItem");
      expect(entry.position).toBe(index + 1);
      expect(item.url).toBe(site + paths[index]);
      expect(item.name).toMatch(/\S/);
      expect(item.description).toMatch(/\S/);
      const text = await link.evaluate((a) => (a.closest("article, li") ?? a).innerText.replace(/\s+/g, " "));
      expect(text).toContain(item.name);
      expect(text).toContain(item.description);
      await expect(link).toHaveAccessibleName(text);
      // On touch WebKit even a trial click can navigate. Check the real
      // target page, then return to the list for the next item.
      await link.click();
      await expect(page).toHaveURL(paths[index]);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL("/learn");
    }
    await page.locator('footer a[href="/intelligence"]').click();
    await expect(page).toHaveURL("/intelligence");
  });
});

test("guide links fit phone through desktop widths and enlarged text", async ({ page }) => {
  await page.goto("/learn");
  await dismissPrivacy(page);
  await waitForGuideFonts(page);
  const links = guideLinks(page);
  await expect(links).toHaveCount(GUIDE_PATHS.length);
  async function checkLayout(width) {
    await page.setViewportSize({ width, height: 900 });
    await expectPageGeometry(page);
    const small = await links.evaluateAll((nodes) => nodes.filter((link) => {
      const rect = link.getBoundingClientRect();
      return rect.width < 44 || rect.height < 44;
    }).map((link) => link.pathname));
    expect(small, `targets below 44px at ${width}px`).toEqual([]);
  }
  for (const width of [320, 390, 430, 768, 820, 896, 897, 920, 1024, 1440]) {
    await checkLayout(width);
    const timing = page.getByRole("region", { name: "Cycle timing" }).getByRole("link");
    const first = await timing.nth(0).boundingBox();
    const second = await timing.nth(1).boundingBox();
    if (width <= 896) {
      expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
    } else {
      expect(second.y).toBe(first.y);
      expect(second.x).toBeGreaterThanOrEqual(first.x + first.width);
    }
    for (const card of await page.locator("main a[data-art]").all()) {
      const title = await card.locator("h3").boundingBox();
      const art = await card.locator("div[aria-hidden=true]").boundingBox();
      expect(art.y + art.height).toBeGreaterThan(title.y);
      expect(art.y).toBeLessThan(title.y + title.height);
    }
  }
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await checkLayout(390);
});

for (const width of [390, 1440]) {
  test(`featured guides have visible keyboard focus at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/learn");
    await dismissPrivacy(page);
    const links = guideLinks(page);
    await links.first().focus();
    for (const [key, index] of [["Tab", 1], ["Shift+Tab", 0]]) {
      await page.keyboard.press(key);
      const link = links.nth(index);
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport();
      expect(await link.evaluate((a) => a.matches(":focus-visible"))).toBe(true);
    }
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(TOP_GUIDES[0]);
  });
}

test("legacy guide links land directly at the replacement section", async ({ request, page }) => {
  test.setTimeout(90_000);
  const destinations = [
    ["/learn/pms-relationship-timing", "/learn/support-partner-during-pms#what-to-avoid"],
    ["/learn/cycle-aware-relationship-timing", "/learn/menstrual-cycle-phases-for-partners#support"],
    ["/learn/menstrual-cycle-day-by-day-for-partners", "/learn/menstrual-cycle-phases-for-partners#cycle-variation"],
    ["/learn/why-moodmap", "/learn/period-tracking-for-men#daily-guidance"],
    ["/learn/moodmap-glossary", "/support#app-terms"],
    ["/how-moodmap-works", "/learn/period-tracking-for-men#daily-guidance"],
    ["/learn/how-moodmap-works", "/learn/period-tracking-for-men#daily-guidance"],
  ];
  for (const [source, to] of destinations) {
    const response = await request.get(source, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    const url = new URL(response.headers().location, response.url());
    expect(url.pathname + url.hash).toBe(to);
    const result = await page.goto(source);
    expect(result.status()).toBe(200);
    await expect(page).toHaveURL(to);
    await expect(page.locator(url.hash)).toHaveCount(1);
    await expect(page.locator(url.hash)).toBeInViewport();
  }
});

