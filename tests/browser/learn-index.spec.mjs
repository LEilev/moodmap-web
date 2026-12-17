import { test, expect, GUIDE_PATHS, TOP_GUIDES, dismissPrivacy, expectPageGeometry } from "./fixtures.mjs";

const site = "https://moodmap-app.com";
const destinations = [...GUIDE_PATHS, "/intelligence"];
const guideLinks = (page) => page.locator('main a[href^="/learn/"], main a[href="/intelligence"]');

test.describe("Guide index without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("every destination is reachable once and the collection matches the rendered order", async ({ page }) => {
    await page.goto("/learn");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", site + "/learn");
    const links = guideLinks(page);
    const paths = await links.evaluateAll((nodes) => nodes.map((a) => a.getAttribute("href")));
    expect([...paths].sort()).toEqual([...destinations].sort());
    expect(paths.slice(0, TOP_GUIDES.length)).toEqual(TOP_GUIDES);

    const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
      scripts.map((script) => JSON.parse(script.textContent)));
    const collection = schemas.find((schema) => schema["@type"] === "CollectionPage");
    expect(collection.url).toBe(site + "/learn");
    expect(collection.description).toBe(await page.locator('meta[name="description"]').getAttribute("content"));
    const list = collection.mainEntity;
    expect(list["@type"]).toBe("ItemList");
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
      // Check that the link can receive a pointer event even before hydration.
      await link.click({ trial: true });
    }
    await page.locator('main a[href="/intelligence"]').click();
    await expect(page).toHaveURL("/intelligence");
  });
});

test("guide links fit phone through desktop widths and enlarged text", async ({ page }) => {
  await page.goto("/learn");
  await dismissPrivacy(page);
  await page.evaluate(() => document.fonts.ready);
  const links = guideLinks(page);
  await expect(links).toHaveCount(destinations.length);
  async function checkLayout(width) {
    await page.setViewportSize({ width, height: 900 });
    await expectPageGeometry(page);
    const small = await links.evaluateAll((nodes) => nodes.filter((link) => {
      const rect = link.getBoundingClientRect();
      return rect.width < 44 || rect.height < 44;
    }).map((link) => link.pathname));
    expect(small, `targets below 44px at ${width}px`).toEqual([]);
  }
  for (const width of [320, 390, 430, 768, 820, 920, 1024, 1440]) {
    await checkLayout(width);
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
