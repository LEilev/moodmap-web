import { test, expect, dismissPrivacy, events, expectPageGeometry, waitForGuideFonts } from "./fixtures.mjs";

const path = "/learn/moodmap-vs-duosync";

for (const javaScriptEnabled of [true, false]) {
  test.describe(`MoodMap vs DuoSync ${javaScriptEnabled ? "with" : "without"} JavaScript`, () => {
    test.use({ javaScriptEnabled, viewport: { width: 390, height: 844 } });

    test("the comparison, three free days and hormone charts work on a phone", async ({ page }) => {
      await page.goto(path);
      if (javaScriptEnabled) await dismissPrivacy(page);
      await waitForGuideFonts(page);
      await page.locator('main header a[href="#compare"]').click();
      await expect(page).toHaveURL(/#compare$/);
      const table = page.locator("#compare table");
      await expect(table.locator("thead th")).toHaveText(["Feature", "MoodMap", "DuoSync"]);
      await expect(table.locator("tbody tr")).toHaveCount(13);
      const example = page.locator("#three-days");
      await expect(example.getByRole("radio", { name: "Day 26" })).toBeChecked();
      for (const [day, title] of [[26, "You ate. Did you apologize?"], [27, "Bring the date home."], [28, "Take the first trip out the door."]]) {
        await example.getByRole("radio", { name: "Day " + day }).check();
        const panel = example.locator("fieldset > div:visible");
        await expect(panel).toHaveCount(1);
        await expect(panel.getByRole("heading", { name: title })).toBeVisible();
        await panel.locator("summary").filter({ hasText: "Hormones" }).click();
        const chart = panel.getByRole("combobox", { name: "Choose a hormone for Day " + day });
        await expect(chart.locator("option")).toHaveCount(5);
        const curves = panel.locator("figure svg g");
        await expect(curves.first()).toBeVisible();
        await chart.selectOption({ index: 4 });
        await expect(curves.first()).toBeHidden();
        await expect(curves.last()).toBeVisible();
      }
      for (const id of ["capacity", "pms-guide"]) {
        await example.locator(`button[popovertarget="${id}"]:visible`).click();
        const sheet = page.locator("#" + id);
        await expect(sheet).toBeVisible();
        if (id === "pms-guide") await expect(sheet.locator("details")).toHaveCount(8);
        await sheet.getByRole("button", { name: "Close" }).click();
        await expect(sheet).toBeHidden();
      }
      for (const width of [390, 320, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        await expectPageGeometry(page);
      }
    });
  });
}

test("the shortcuts select the advertised day and open the current chart", async ({ page }) => {
  await page.goto(path);
  await dismissPrivacy(page);
  await page.getByRole("link", { name: /Explore Day 28/ }).click();
  await expect(page.getByRole("radio", { name: "Day 28" })).toBeChecked();
  await page.getByRole("link", { name: "explore five curves" }).click();
  await expect(page.getByRole("combobox", { name: "Choose a hormone for Day 28" })).toBeVisible();
  await page.getByRole("link", { name: "Try three days of MoodMap Free" }).click();
  await expect(page.getByRole("radio", { name: "Day 26" })).toBeChecked();
});

test("the comparison logs each visible section once after analytics consent", async ({ page, analyticsCalls }) => {
  await page.goto(path);
  const sections = () => events(analyticsCalls, "guide_section_view").map(call => call[2].section);
  await page.locator("#three-days").scrollIntoViewIfNeeded();
  expect(sections()).toEqual([]);
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  for (const section of ["demo", "download", "comparison", "demo"]) {
    await page.locator(`[data-guide-milestone="${section}"]`).scrollIntoViewIfNeeded();
    await expect.poll(sections).toContain(section);
  }
  expect(sections().sort()).toEqual(["comparison", "demo", "download"]);
});
