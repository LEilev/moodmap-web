import { test, expect, expectRadioFocus, dismissPrivacy, expectPageGeometry, waitForGuideFonts } from "./fixtures.mjs";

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
  await expect(page.getByRole("heading", { name: "What phase is my partner in today?" })).toHaveCount(1);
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


test("Guide 1 introduces all three ways of counting and links to setup", async ({ page }) => {
  await page.goto(path);
  await dismissPrivacy(page);
  const overview = page.locator("#phase-overview");
  await expect(overview.locator("dl dt span")).toHaveText(["2", "4", "6"]);
  const early = page.locator("main header section");
  await expect(early.getByRole("heading", { name: "What phase is my partner in today?" })).toBeVisible();
  await expect(early).toContainText("Get one free Move a day and see why it helps.");
  await expect(early.locator('[data-mm-placement="guide-window-overview"] a')).toHaveCount(2);
  await expect(page.locator("#cycle-variation a[href$='#get-started']")).toHaveAttribute("href", "/learn/period-tracking-for-men#get-started");
  await expect(page.locator('#support [data-mm-placement="guide-inline"] a')).toHaveCount(2);
  await expect(page.locator('main [data-mm-placement="guide-end"] a')).toHaveCount(2);
  await expectPageGeometry(page);
});

test.describe("Cycle windows without scripts", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  test("Every choice shows one matching example and reaches the right heading", async ({ page }) => {
    await page.goto(path);
    const picker = page.locator("main header figure");
    const controls = picker.getByRole("radio");
    await expect(controls).toHaveCount(6);
    const tip = picker.locator("figcaption > div:visible");
    await expect(tip).toHaveCount(0);
    await controls.first().check();
    await expect(tip).toContainText("heating pad");
    await expect(picker.locator("figcaption small")).toHaveText("28-day example · 5 period days · 5-day PMS window");
    const summaries = {
      menstruation: [1, "Day One. Better Mood. Worse Pain?"],
      follicular: [6, "She's Getting Her Day Back"],
      ovulation: [14, "More Than Good Company"],
      "post-ovulation": [16, "Progesterone’s Other Job Is in Her Brain"],
      luteal: [19, "A Rough Night Can Follow Her Into Today"],
      pms: [27, "Less Noise. Still You."],
    };
    await page.emulateMedia({ reducedMotion: "reduce" });
    const colors = new Set();
    for (const input of await controls.all()) {
      await input.check();
      const value = await input.getAttribute("value");
      await expect(tip).toHaveCount(1);
      await expect(tip).toHaveAttribute("id", "idea-" + value);
      const [day, title] = summaries[value];
      await expect(tip).toContainText("Day " + day + " ·");
      await expect(tip.locator("strong")).toHaveText(title);
      await expect(tip.locator("b")).toHaveText("One idea to try");
      const id = "#window-" + value;
      await expect(tip.locator("a")).toHaveAttribute("href", id);
      await expect(page.locator(id)).toHaveCount(1);
      colors.add(await picker.locator("fieldset > div").evaluate(el => getComputedStyle(el).backgroundColor));
    }
    expect(colors.size).toBe(6);
    await tip.locator("a").click();
    await expect(page.locator("#window-pms")).toBeInViewport();
    const profiles = page.locator('figure[data-cycle-figure="cocktail"] details');
    await expect(profiles.locator("dl").first()).toBeHidden();
    await profiles.locator("summary").click();
    await expect(profiles.locator("dl:visible")).toHaveCount(7);
    await expectPageGeometry(page);
  });
});

test.describe("Cycle window controls", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("All six windows fit their labels and respond to touch and arrow keys", async ({ page }) => {
    await page.goto(path);
    await dismissPrivacy(page);
    await waitForGuideFonts(page);
    const picker = page.locator("main header figure");
    const controls = picker.getByRole("radio");
    const tip = picker.locator("figcaption > div:visible");
    for (const width of [320, 360, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      for (const label of await picker.locator("label").all()) {
        const box = await label.boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(box.height).toBeLessThanOrEqual(46);
        // A 44px box can be reported as 43.99997 in Firefox.
        expect(box.height).toBeGreaterThanOrEqual(44 - 0.001);
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    for (const input of await controls.all()) {
      await input.tap();
      await expect(input).toBeChecked();
      await expect(tip).toHaveAttribute("id", "idea-" + await input.getAttribute("value"));
    }
    // WebKit can stop at the ends of a native group. Traverse both
    // directions without assuming the last radio wraps to the first.
    const choices = await controls.all();
    await choices.at(-1).focus();
    for (const [key, order] of [
      ["ArrowLeft", choices.slice(0, -1).reverse()],
      ["ArrowRight", choices.slice(1)],
    ]) {
      for (const input of order) {
        await page.keyboard.press(key);
        await expect(input).toBeChecked();
        await expectRadioFocus(input);
        await expect(tip).toHaveAttribute("id", "idea-" + await input.getAttribute("value"));
      }
    }
    await expectPageGeometry(page);
  });
});
