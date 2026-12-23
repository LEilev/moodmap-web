import { readFileSync } from "node:fs";
import { test, expect, dismissPrivacy, expectPageGeometry, expectRadioFocus, waitForGuideFonts } from "./fixtures.mjs";
import { DAILY_EXAMPLES } from "../../src/lib/notification-examples.mjs";

const pmsPath = "/learn/support-partner-during-pms#pms-examples";
const { days } = JSON.parse(readFileSync(new URL("../../src/app/learn/moodmap-vs-duosync/examples.json", import.meta.url)));

test.use({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });

test("Homepage opens all six choices, the first complete tip and both stores on mobile", async ({ page }) => {
  await page.goto("/");
  await dismissPrivacy(page);
  await page.getByRole("link", { name: "Try six PMS situations", exact: true }).click();
  await expect(page).toHaveURL(pmsPath);
  await waitForGuideFonts(page);
  const demo = page.locator("#pms-examples");
  await expect(demo.locator("label")).toHaveCount(6);
  await expect(demo.locator('[data-mm-exposure="guide-examples"] label')).toHaveCount(6);
  await expect(demo.getByText("Six situations every PMS day. Plus your daily Move.")).toBeVisible();
  await expect(demo.locator('a[href*="apps.apple.com"], a[href*="play.google.com"]')).toHaveCount(2);
  for (const item of await demo.locator("label, [data-scene]:visible p:visible, [data-mm-placement] a").all()) {
    await expect(item).toBeInViewport({ ratio: 0.99 });
  }
  await expect(demo.locator("[data-scene]:visible")).toContainText("You can still be her pillow.");
  await expect(page.locator('[data-guide-progress] a[aria-current="location"]')).toHaveAttribute("href", "#pms-examples");
  await demo.getByRole("radio", { name: "Broken promise", exact: true }).check();
  for (const store of await demo.locator("[data-mm-placement] a").all()) {
    await expect(store).toBeInViewport({ ratio: 0.99 });
  }
  await expectPageGeometry(page);
});

test("each PMS icon animates on activation, replays and respects reduced motion", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    window.pmsStarts = new Set();
    document.addEventListener("animationstart", event => {
      const svg = event.target.closest("#pms-examples label svg");
      if (svg) window.pmsStarts.add(svg.closest("label").control.value);
    });
  });
  await page.goto(pmsPath);
  await dismissPrivacy(page);
  const demo = page.locator("#pms-examples");
  const radios = demo.getByRole("radio");
  const starts = () => page.evaluate(() => [...window.pmsStarts]);
  const running = () => demo.locator("label svg").evaluateAll(icons =>
    icons.flatMap(icon => icon.getAnimations({ subtree: true })).filter(animation => animation.playState === "running").length
  );
  await expect(demo.locator("label svg")).toHaveCount(6);
  expect(await starts()).toEqual([]);
  const activate = radio => testInfo.project.use.hasTouch ? radio.tap() : radio.click();
  for (const radio of await radios.all()) {
    await activate(radio);
    await expect(demo.locator("[data-scene]:visible")).toHaveAttribute("id", await radio.getAttribute("aria-controls"));
    await expect.poll(starts).toContain(await radio.getAttribute("value"));
  }
  await expect.poll(running).toBe(0);
  await page.evaluate(() => window.pmsStarts.clear());
  await activate(radios.last());
  await expect.poll(starts).toEqual(["bag"]);
  await radios.last().press("ArrowLeft");
  await expect(radios.nth(4)).toBeChecked();
  await expect.poll(starts).toContain("heart");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await activate(radios.first());
  await expect(radios.first()).toBeChecked();
  expect(await starts()).not.toContain("audio");
  expect(await running()).toBe(0);
});

test.describe("PMS support on a small touch screen", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 800 } });

  test("the tracker leads to six usable scenes and leaves no inputs for private notes", async ({ page }) => {
    await page.goto("/learn/period-tracking-for-men");
    await dismissPrivacy(page);
    await page.locator(`main a[href="${pmsPath}"]`).first().tap();
    await expect(page).toHaveURL(/\/learn\/support-partner-during-pms#pms-examples$/);
    await waitForGuideFonts(page);
    const demo = page.locator("#pms-examples");
    await expect(demo).toHaveAccessibleName(/\S/);
    await expect(demo).toBeInViewport();
    await expect(demo).toContainText(/Free/i);
    await expect(demo.locator('input:not([type="radio"]), textarea, [contenteditable=true]')).toHaveCount(0);
    const options = demo.getByRole("radio");
    await expect(options).toHaveCount(6);
    await expect(demo.locator("details[open]")).toHaveCount(0);
    for (const radio of await options.all()) {
      await radio.tap();
      await expect(radio).toBeChecked();
      const panel = demo.locator("[data-scene]:visible");
      await expect(panel).toHaveCount(1);
      await expect(panel).toHaveAttribute("id", await radio.getAttribute("aria-controls"));
      await expect(panel.locator("h3")).toBeVisible();
      await expect(panel.locator("p:visible")).toHaveCount(2);
      await expect(panel.locator("p:visible").last()).toContainText("Why it helps");
      await expect(demo.locator('a[href="/pro#date-night"]:visible')).toHaveCount(
        (await radio.getAttribute("value")) === "food" ? 1 : 0
      );
      const note = panel.locator("details p").first();
      await expect(note).toBeHidden();
      await panel.locator("summary").tap();
      await expect(note).toBeVisible();
      await expect(page.locator("#timing [data-scene]:visible")).toHaveText(await note.innerText(), { useInnerText: true });
      await panel.locator("summary").tap();
    }
    await demo.locator("[data-scene]:visible summary").tap();
    await demo.getByRole("link", { name: "How reminders work" }).tap();
    await expect(page.locator("#timing h2")).toBeInViewport();
    await expect(page.locator("#pms-tracker h3")).toContainText("bathroom");
    const reminders = page.locator('[data-mm-exposure="guide-reminders"]').getByRole("link", { name: "Compare PMS reminders" });
    await expect(reminders).toHaveAttribute("href", "/pro#pms-support");
    await expectPageGeometry(page);
    await reminders.tap();
    await expect(page).toHaveURL("/pro#pms-support");
    await expect(page.locator("#pms-support")).toBeInViewport({ ratio: 0.95 });
    await expect(page.locator("#pms-support")).toContainText(/phone reminder/i);
  });
});

test.describe("The examples work from the server HTML", () => {
  test.use({ javaScriptEnabled: false });

  test("Late dinner links straight to the date night example without JavaScript", async ({ page }) => {
    await page.goto(pmsPath);
    const bridge = page.locator('#pms-examples a[href="/pro#date-night"][data-mm-placement="guide-examples"]');
    await expect(bridge).toHaveCount(1);
    await expect(bridge).toBeHidden();
    await page.getByRole("radio", { name: "Late dinner" }).check();
    await expect(bridge).toBeVisible();
    await expect(bridge).toHaveAttribute("href", "/pro#date-night");
    await bridge.click();
    await expect(page).toHaveURL("/pro#date-night");
    await expect(page.locator("#date-night h2")).toBeInViewport();
  });

  test("PMS disclosures respond to the keyboard with scripts disabled", async ({ page }) => {
    await page.goto(pmsPath);
    const radio = page.getByRole("radio", { name: "Too much noise", exact: true });
    await radio.focus();
    await radio.press("ArrowRight");
    const bath = page.getByRole("radio", { name: "Bath time", exact: true });
    await expect(bath).toBeChecked();
    await expectRadioFocus(bath);
    await expect(page.locator("#pms-scene-bath h3")).toContainText("Lego");
    const card = page.locator("#pms-scene-bath details");
    const control = card.locator("summary");
    const note = card.locator("p").last();
    await expect(note).toBeHidden();
    await control.press("Enter");
    await expect(control).toBeFocused();
    await expect(note).toBeVisible();
    await control.press("Space");
    await expect(note).toBeHidden();
  });

  test("the general stress study remains outside the phase examples during keyboard navigation", async ({ page }) => {
    await page.goto("/learn/menstrual-cycle-phases-for-partners");
    const picker = page.locator("main header figure");
    const source = page.locator('#support a[href="https://pubmed.ncbi.nlm.nih.gov/17201784/"]');
    await expect(source).toHaveCount(1);
    await expect(picker.locator('a[href*="17201784"]')).toHaveCount(0);
    const previous = picker.locator('input[value="post-ovulation"]');
    await previous.check();
    await expect(source).toBeVisible();
    await previous.press("ArrowRight");
    await expect(picker.locator('input[value="luteal"]')).toBeChecked();
    await expect(source).toBeVisible();
    await expect(picker.locator("#idea-luteal")).toContainText(/Day 19/);
    await expect(picker.locator("#idea-luteal")).toContainText("sleep less well");
    await expectPageGeometry(page);
    await page.keyboard.press("ArrowRight");
    await expect(picker.locator('input[value="pms"]')).toBeChecked();
    await expect(source).toBeVisible();
  });

  test("each comparison day shows the right Free excerpts and separates the paid tip", async ({ page }) => {
    await page.goto("/learn/moodmap-vs-duosync");
    const demo = page.locator("#three-days");
    for (const day of days) {
      await demo.getByRole("radio", { name: "Day " + day.day }).check();
      const panel = demo.locator("fieldset > div:visible");
      const alert = DAILY_EXAMPLES[day.notificationKey];
      const free = panel.locator(":scope > div").first();
      await expect(free).toContainText(alert.hook);
      await expect(free).toContainText(alert.body);
      await expect(free).not.toContainText(alert.premiumAddition);
      const paid = panel.locator(":scope > div").last();
      await expect(paid).toContainText(/Premium/i);
      await expect(paid).toContainText(alert.premiumAddition);
      await expect(panel.getByRole("heading", { name: day.title, exact: true })).toBeVisible();
      await expect(panel.getByText(day.subtitle, { exact: true })).toBeVisible();
      await panel.locator("summary", { hasText: /Hormones/i }).click();
      for (const text of day.hormones) await expect(panel.getByText(text, { exact: true })).toBeVisible();
      await panel.locator("summary", { hasText: /Risk Assessment/i }).click();
      await expect(panel.getByText(day.brief, { exact: true })).toBeVisible();
      await expect(panel.getByText(day.risk, { exact: true })).toBeVisible();
    }
  });
});
