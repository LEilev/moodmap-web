import { test, expect, expectPageGeometry, waitForGuideFonts } from "./fixtures.mjs";
import { dayOneRead, lutealRead, ovulationBond } from "../../src/lib/move-examples.mjs";
import { DAILY_EXAMPLES, PMS_ALERT, PRIVATE_REMINDER, SHOW_NOTE_TEXT, RISK_ALERT } from "../../src/lib/notification-examples.mjs";

// All examples must be usable from the HTML alone on a small phone.
test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 }, reducedMotion: "reduce" });

async function openPreview(page, slug, id, initial) {
  await page.goto("/learn/" + slug);
  await waitForGuideFonts(page);
  const tabs = page.locator(`fieldset[data-example-tabs="${id}-preview"]`);
  await expect(tabs.getByRole("radio", { name: initial, exact: true })).toBeChecked();
  await expectPageGeometry(page);
  return tabs;
}

async function select(tabs, name) {
  const radio = tabs.getByRole("radio", { name, exact: true });
  await radio.check();
  await expect(radio).toBeChecked();
  await expectPageGeometry(tabs.page());
}

for (const [slug, move, destination] of [
  ["best-period-tracking-apps-for-men", dayOneRead, "/pro#moves"],
  ["luteal-phase-relationships", lutealRead, "/pro#moves"],
  ["hormones-attraction-and-intimacy", ovulationBond, "/pro#phase-ovulation"],
]) {
  test(`${slug} reveals the ${move.lane} example and WHY without scripts`, async ({ page }) => {
    await page.goto("/learn/" + slug);
    await waitForGuideFonts(page);
    const card = page.locator(`[data-guide-move="${move.lane}"]`);
    await expect(card.getByRole("heading")).toHaveText(move.title);
    await expect(card.getByText(move.action, { exact: true })).toBeVisible();
    if (move.practice) {
      await card.locator("summary", { hasText: "What could I say?" }).click();
      for (const line of move.practice) await expect(card.getByText(line, { exact: true })).toBeVisible();
    }
    const why = card.getByText(move.why, { exact: true });
    await expect(why).toBeHidden();
    await card.locator("summary", { hasText: /why/i }).click();
    await expect(why).toBeVisible();
    await expect(card.getByRole("link")).toHaveAttribute("href", destination);
    await expectPageGeometry(page);
  });
}

test("hiding the lock screen note replaces its contents with the app’s private text", async ({ page }) => {
  const tabs = await openPreview(page, "track-period-without-sharing-an-app", "lock-screen", "On");
  const personal = tabs.getByText("Pick up the overnight pads.", { exact: true });
  const discreet = tabs.getByText(PRIVATE_REMINDER, { exact: true });
  await expect(tabs).toHaveAccessibleName(SHOW_NOTE_TEXT);
  await expect(personal).toBeVisible();
  await expect(discreet).toBeHidden();
  await select(tabs, "Off");
  await expect(discreet).toBeVisible();
  await expect(personal).toBeHidden();
  await expect(page.locator('#lock-screen a[href="/learn/period-tracking-for-men#get-started"]')).toBeVisible();
});

test("shifting ovulation moves both windows and keeps the safety note visible", async ({ page }) => {
  const tabs = await openPreview(page, "fertile-window-explained", "fertile-window", "28 days");
  for (const [length, day, fertile, ovulation] of [[28, 14, "9–15", "13–15"], [30, 16, "11–17", "15–17"]]) {
    await select(tabs, length + " days");
    await expect(tabs.getByText("Estimated ovulation · Day " + day)).toBeVisible();
    await expect(tabs.getByText("Fertile window · Days " + fertile)).toBeVisible();
    await expect(tabs.getByText("Ovulation window · Days " + ovulation)).toBeVisible();
    await expect(page.locator('[data-calendar-example="fertile-window"] strong', { hasText: "contraception" })).toBeVisible();
  }
});

test("the hormone chart updates its accessible description and links to the study", async ({ page }) => {
  const tabs = await openPreview(page, "understanding-her-hormones", "hormones", "Day 21");
  await expect(tabs.getByRole("img")).toHaveAccessibleName(/^Day 21 of a 28-day example/);
  await expect(tabs.getByText("Progesterone is at its peak")).toBeVisible();
  await select(tabs, "Day 8");
  await expect(tabs.getByRole("img")).toHaveAccessibleName(/^Day 8 of a 28-day example/);
  await expect(tabs.getByText("Estradiol is climbing")).toBeVisible();
  const chart = page.locator('[data-calendar-example="hormones"]');
  await chart.locator("summary").click();
  const study = chart.getByRole("link", { name: /Read the study/ });
  await expect(study).toHaveAttribute("href", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8042396/");
  await expectPageGeometry(page);
});

test("changing the PMS window keeps the expected period fixed on Friday", async ({ page }) => {
  const tabs = await openPreview(page, "explain-pms-to-your-boyfriend", "pms-window", "3 days");
  await expect(tabs.locator("dd:visible")).toHaveText(["Tue – Thu", "Friday"]);
  await select(tabs, "5 days");
  await expect(tabs.locator("dd:visible")).toHaveText(["Sun – Thu", "Friday"]);
  await expect(page.locator('#timing a[href="/learn/cycle-app-for-my-boyfriend#reminders"]')).toBeVisible();
});

test("the dinner reminder distinguishes one-time, next-cycle and recurring reminders", async ({ page }) => {
  const tabs = await openPreview(page, "help-without-asking", "repeat", "Every cycle");
  await expect(tabs.getByText(/expected first day of each period/)).toBeVisible();
  await expect(tabs.locator("strong:visible")).toHaveText("Premium");
  await select(tabs, "Next cycle");
  await expect(tabs.getByText(/once more/)).toBeVisible();
  await expect(tabs.locator("strong:visible")).toHaveText("Premium");
  await select(tabs, "Off");
  await expect(tabs.getByText(/one reminder on the date/)).toBeVisible();
  await expect(tabs.locator("strong:visible")).toHaveText("Free");
});

test("the boyfriend guide separates his own note, the free Daily and the full Cycle alert", async ({ page }) => {
  const tabs = await openPreview(page, "cycle-app-for-my-boyfriend", "his-phone", "His note");
  const hisNote = tabs.getByText("Pads with wings. Her usual chocolate. Pick them up on the way home.", { exact: true });
  const daily = DAILY_EXAMPLES.period;
  await expect(hisNote).toBeVisible();
  await select(tabs, "Daily");
  await expect(hisNote).toBeHidden();
  await expect(tabs.getByText(daily.hook, { exact: true })).toBeVisible();
  await expect(tabs.getByText(daily.body, { exact: true })).toBeVisible();
  await expect(tabs.getByText(PMS_ALERT.hook)).toBeHidden();
  await select(tabs, "Cycle alert");
  await expect(tabs.getByText(daily.hook)).toBeHidden();
  await expect(tabs.getByText(PMS_ALERT.hook, { exact: true })).toBeVisible();
  const alertBody = tabs.getByText(PMS_ALERT.body + " " + PMS_ALERT.premiumAddition, { exact: true });
  await expect(alertBody).toBeVisible();
  expect(await alertBody.textContent()).toBe(PMS_ALERT.body + "\n" + PMS_ALERT.premiumAddition);
  await expect(page.locator('#reminders a[href="#send"]')).toBeVisible();
});

test("PMS example follows the TV remote, shows the real Premium tip first and preserves shared targets", async ({ page }) => {
  await page.goto("/learn/support-partner-during-pms");
  const section = page.locator("#what-pms-can-feel-like");
  const demo = section.locator('[data-example-tabs="daily-pms"]');
  const message = DAILY_EXAMPLES.pms;
  await expect(demo.getByRole("radio", { name: "Premium" })).toBeChecked();
  await expect(demo.locator("strong:visible")).toHaveText(message.hook);
  const body = demo.locator("strong:visible + div");
  expect(await body.textContent()).toBe(message.body + " " + message.premiumAddition);
  await select(demo, "Free");
  expect(await body.textContent()).toBe(message.body);
  await expect(section.locator('a[data-mm-placement="guide-preview"]')).toHaveAttribute("href",
    process.env.NEXT_PUBLIC_PMS_PREVIEW_TEST === "1" ? "/pro#phase-pms" : "#download");
  for (const id of ["listen", "what-helps", "download"]) await expect(page.locator("#" + id)).toHaveCount(1);
});

test("the tracker shows Daily and the Premium tip with the exact app copy on all three days", async ({ page }) => {
  await page.goto("/learn/period-tracking-for-men");
  const group = page.getByRole("group", { name: "Explore three example days in MoodMap" });
  for (const [index, message] of [DAILY_EXAMPLES.chocolate, DAILY_EXAMPLES.period, DAILY_EXAMPLES.follicular].entries()) {
    await group.getByRole("radio").nth(index).check();
    const card = group.locator("[data-preview]:visible");
    expect(await card.locator("strong").first().textContent()).toBe(message.hook);
    expect(await card.locator("strong + p").first().textContent()).toBe(message.body);
    expect(await card.locator("strong + p").last().textContent()).toBe(message.premiumAddition);
    await expectPageGeometry(page);
  }
  await expect(page.locator('#examples a[href="#get-started"]')).toBeVisible();
  await expect(page.locator('#daily-guidance [data-mm-placement="guide-inline"] a')).toHaveCount(2);
});

test("Flo comparison shows the exact app notification and the corrected READ beside PLAN", async ({ page }) => {
  await page.goto("/learn/moodmap-vs-flo-for-partners");
  const group = page.locator("#command-deck");
  await expect(group.locator("#move-PLAN")).toBeChecked();
  await group.locator('label[for="move-READ"]').click();
  await expect(group.locator("#example-READ")).toContainText("Which part did she cancel?");
  const pms = DAILY_EXAMPLES.pms;
  const title = page.locator("#today strong").filter({ hasText: pms.hook });
  expect(await title.textContent()).toBe(pms.hook);
  expect(await title.locator("..").locator("p").textContent()).toBe(pms.body + " " + pms.premiumAddition);
  expect(await page.locator("#science blockquote").textContent()).toBe(DAILY_EXAMPLES.chocolate.premiumAddition);
  await expect(page.locator('#today a[href="/pro#moves"]')).toBeVisible();
  await expectPageGeometry(page);
});

test("Premium keeps the exact Risk title and newline between state and action", async ({ page }) => {
  await page.goto("/pro");
  await page.locator("summary", { hasText: "How do Cycle and Risk alerts work?" }).click();
  const quote = page.locator("details blockquote").filter({ hasText: RISK_ALERT.hook });
  await expect(quote).toBeVisible();
  expect(await quote.locator("strong").textContent()).toBe(RISK_ALERT.hook);
  expect(await quote.textContent()).toBe(RISK_ALERT.hook + RISK_ALERT.body + "\n" + RISK_ALERT.premiumAddition);
});
