import { test, expect, TOP_GUIDES, dismissPrivacy, events, expectPageGeometry, waitForGuideFonts } from "./fixtures.mjs";

const [path] = TOP_GUIDES;
const store = '[data-mm-placement="guide-window-overview"]';
const result = '[aria-label="Cycle guidance"]';
const button = (page, name) => page.getByRole("button", { name, exact: true });
const field = page => page.locator("#phase-start");
const links = page => page.locator(store + " a").evaluateAll(list => list.map(a => a.href));
const snapshot = page => page.evaluate(() => ({
  url: location.href, history: history.state, local: { ...localStorage }, session: { ...sessionStorage },
  cookies: document.cookie, events: (window.dataLayer || []).filter(entry => entry[0] === "event").map(entry => entry[1]),
}));

test.use({ viewport: { width: 390, height: 844 } });

test("The first answer fits above the consent panel and Clear resets focus", async ({ page }) => {
  await page.goto(path);
  await waitForGuideFonts(page);
  const panel = page.locator(".mm-privacy-panel");
  await expect(panel).toBeVisible();
  const first = await field(page).boundingBox();
  expect(first.y + first.height).toBeLessThanOrEqual(620);
  await expect(field(page)).toHaveValue("");
  await expect(page.locator(result)).toContainText("Example · Day 8 · Follicular window");
  await field(page).fill("23");
  await field(page).press("Enter");
  const card = page.locator(result);
  await expect(card).toBeFocused();
  await expect(card).toContainText("Estimated Day 24 · Luteal window");
  await expect(card).not.toContainText("Day 8");
  const bounds = await card.boundingBox();
  expect(bounds.y).toBeGreaterThanOrEqual(70);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual((await panel.boundingBox()).y);
  await dismissPrivacy(page);
  await card.getByText("Clear", { exact: true }).click();
  await expect(field(page)).toBeFocused();
  await expect(field(page)).toHaveValue("");
  await expect(card).toContainText("Example · Day 8");
});

test("All six windows share one store pair, and exploring a window keeps its estimate private", async ({ page, analyticsCalls }) => {
  await page.goto(path);
  await dismissPrivacy(page);
  const original = await links(page);
  expect(original).toHaveLength(2);
  const card = page.locator(result);
  const url = page.url();
  for (const [ago, name, action] of [
    [0, "Menstruation", "heating pad"], [7, "Follicular", "night market"], [12, "Ovulation", "flirt back"],
    [15, "Post-ovulation", "breakfast"], [18, "Luteal", "half hour"], [25, "PMS", "playlist"],
  ]) {
    await field(page).fill(String(ago));
    await button(page, "Estimate her phase").click();
    await expect(card.locator("h3")).toHaveText("Estimated Day " + (ago + 1) + " · " + name + " window");
    await expect(card).toContainText(action);
    await expect(card).toContainText("28-day cycle, 5 bleeding days and a 3-day PMS window");
    expect(await links(page)).toEqual(original);
    await button(page, "Explore this window").click();
    await expect(page.locator("#window-" + name.toLowerCase())).toBeFocused();
    expect(page.url()).toBe(url);
    if (ago === 7) {
      await page.locator('input[name="cycle-window"][value="pms"]').check();
      await expect(page.locator("#idea-pms")).toBeVisible();
      await expect(card.locator("h3")).toHaveText("Estimated Day 8 · Follicular window");
    }
    await button(page, "Change details").click();
    await expect(field(page)).toHaveValue(String(ago));
  }
  expect(events(analyticsCalls, "page_view")).toHaveLength(0);
});

test("Errors, settings, unknown date and large text leave no stale answer", async ({ page }) => {
  await page.goto(path);
  await dismissPrivacy(page);
  const input = field(page);
  const card = page.locator(result);
  for (const [value, message] of [["", "Enter 0"], ["-1", "whole number"], ["1.5", "whole number"], ["28", "another period"]]) {
    await input.fill(value);
    await input.press("Enter");
    await expect(page.locator("#estimate-error")).toContainText(message);
    await expect(input).toBeFocused();
    await expect(card).not.toContainText("Estimated Day");
  }
  await input.fill("23");
  await page.locator('[aria-controls="phase-adjustments"]').click();
  await page.getByRole("combobox", { name: "PMS window", exact: true }).selectOption("5");
  await input.press("Enter");
  await expect(card).toContainText("Estimated Day 24 · PMS window");
  await button(page, "Change details").click();
  await page.locator('[aria-controls="phase-adjustments"]').click();
  await page.getByRole("combobox", { name: "PMS window", exact: true }).selectOption("0");
  await page.getByRole("combobox", { name: "Bleeding days", exact: true }).selectOption("1");
  await page.getByRole("combobox", { name: "Usual cycle length", exact: true }).selectOption("38");
  await input.press("Enter");
  await expect(card).toContainText("38-day cycle, 1 bleeding day and the PMS window turned off");
  await button(page, "Clear").click();
  await expect(page.locator('[aria-controls="phase-adjustments"]')).toContainText("28-day cycle · 5 bleeding days · 3 PMS days");
  await button(page, "I don’t know when it started").click();
  await expect(card).toContainText("you can start with that date in MoodMap");
  await expect(card).toContainText("Example · Day 8");
  await button(page, "Change details").click();
  await page.setViewportSize({ width: 320, height: 780 });
  await page.locator('[aria-controls="phase-adjustments"]').click();
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await expectPageGeometry(page);
});

for (const consent of [false, true]) {
  test("Dates stay on the page and clear on back, analytics " + (consent ? "allowed" : "off"), async ({ page, analyticsCalls }) => {
    await page.goto(path);
    if (consent) {
      await button(page, "Allow analytics").click();
      await expect.poll(() => events(analyticsCalls, "page_view").length).toBe(1);
    } else await dismissPrivacy(page);
    await page.waitForLoadState("networkidle");
    const before = await snapshot(page);
    const original = await links(page);
    const calls = [];
    page.on("request", req => calls.push([req.method(), req.url(), req.postData()]));
    await button(page, "Use a date instead").click();
    const input = field(page);
    await expect(input).toHaveAttribute("autocomplete", "off");
    expect(await input.evaluate(el => !el.name && !el.form)).toBe(true);
    const today = await input.getAttribute("max");
    const offset = n => new Date(Date.parse(today) + n * 86400000).toISOString().slice(0, 10);
    await input.fill(offset(1));
    await button(page, "Estimate her phase").click();
    await expect(page.locator("#estimate-error")).toContainText("Choose today or an earlier date");
    await input.fill(offset(-7));
    await button(page, "Estimate her phase").click();
    await expect(page.locator(result)).toContainText("Estimated Day 8");
    expect(await snapshot(page)).toEqual(before);
    expect(await links(page)).toEqual(original);
    expect(calls).toEqual([]);
    await page.locator(store + " a").last().click();
    await page.waitForURL("https://play.google.com/**");
    if (consent) {
      await expect.poll(() => events(analyticsCalls, "store_click").length).toBe(1);
      expect(events(analyticsCalls, "store_click")[0][2]).toMatchObject({
        content_path: path, placement: "guide-window-overview", platform: "android",
      });
    } else expect(events(analyticsCalls, "store_click")).toHaveLength(0);
    expect(JSON.stringify([calls, analyticsCalls])).not.toContain(offset(-7));
    await page.goBack();
    await expect(input).toHaveAttribute("type", "text");
    await expect(input).toHaveValue("");
    await expect(page.locator(result)).toContainText("Example · Day 8");
  });
}

test.describe("Static fallback", () => {
  test.use({ javaScriptEnabled: false });
  test("The count, Day 8, six linked day ranges and stores work without the input", async ({ page }) => {
    await page.goto(path);
    await expect(field(page)).toBeHidden();
    await expect(page.locator("main header")).toContainText("Count the first day of her period as Day 1");
    await expect(page.locator(result)).toContainText("Example · Day 8");
    await expect(page.locator("#cycle-variation dl a")).toHaveCount(6);
    await expect(page.locator(store + " a")).toHaveCount(2);
    await expectPageGeometry(page);
  });
});
