import { readFileSync } from "node:fs";
import { test, expect, dismissPrivacy, expectPageGeometry, waitForGuideFonts } from "./fixtures.mjs";
import { DAILY_EXAMPLES } from "../../src/lib/notification-examples.mjs";

const pmsPath = "/learn/support-partner-during-pms#pms-examples";
const { days } = JSON.parse(readFileSync(new URL("../../src/app/learn/moodmap-vs-duosync/examples.json", import.meta.url)));

test.use({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });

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
    await expect(demo.locator("input, textarea, [contenteditable=true]")).toHaveCount(0);
    const cards = demo.locator("details");
    await expect(cards).toHaveCount(6);
    await expect(demo.locator("details[open]")).toHaveCount(1);
    for (const card of await cards.all()) {
      const summary = card.locator("summary");
      if (await card.getAttribute("open") === null) await summary.tap();
      const lines = card.locator("p");
      await expect(lines).toHaveCount(3);
      for (const line of await lines.all()) {
        await expect(line).toBeVisible();
        const label = await line.locator("strong").innerText();
        expect((await line.innerText()).trim().length).toBeGreaterThan(label.trim().length);
      }
      await summary.tap();
      await expect(lines.first()).toBeHidden();
    }
    await expectPageGeometry(page);
  });
});

test.describe("The examples work from the server HTML", () => {
  test.use({ javaScriptEnabled: false });

  test("PMS disclosures respond to the keyboard with scripts disabled", async ({ page }) => {
    await page.goto(pmsPath);
    const card = page.locator("#pms-examples details").last();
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
