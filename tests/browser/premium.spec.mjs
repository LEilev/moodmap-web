import { test, expect, dismissPrivacy, expectPageGeometry, events, TOP_GUIDES, waitForGuideFonts } from "./fixtures.mjs";
import { PRODUCT } from "../../src/lib/product.js";

// English app notifications: daily.menstruation.1, daily.ovulation.2 and daily.pms.9.
const examples = [
  {
    phase: "Period", hook: "Hormones low. Cramps up.",
    body: "She may feel lighter and laugh at your jokes, then curl up when a cramp hits.",
    extra: "Bring her the heat pack. Sit down beside her.",
  },
  {
    phase: "Ovulation", hook: "One look. Two dirty minds.",
    body: "With high estrogen and low progesterone, she may think about sex while you're out.",
    extra: "Catch her eye across the table and hold it.",
  },
  {
    phase: "PMS", hook: "DON'T BREATHE.",
    body: "Before her period, ordinary sounds like chewing can become harder to tolerate. Breathe responsibly.",
    extra: "If she's overloaded, kill the noise, not the conversation.",
  },
];

async function checkPreview(page) {
  await waitForGuideFonts(page);
  const picker = page.locator("fieldset[data-phase-picker]");
  const demo = page.locator("fieldset[data-plan-demo]");
  const radio = (group, name) => group.getByRole("radio", { name, exact: true });
  const art = page.locator("[data-phase-art]:visible");
  await expect(picker.getByRole("radio").or(demo.getByRole("radio"))).toHaveCount(5);
  const heights = await picker.locator("label").evaluateAll(labels =>
    labels.map(label => label.getBoundingClientRect().height)
  );
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
  expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
  const initial = await demo.boundingBox();

  async function check(phase, plan) {
    await expect(radio(picker, phase)).toBeChecked();
    await expect(radio(demo, plan)).toBeChecked();
    await expect(art).toHaveCount(1);
    await expect(art).toHaveAttribute("data-phase-art", phase.toLowerCase());
    const text = (await demo.innerText()).replace(/\s+/g, " ");
    for (const example of examples) {
      const selected = example.phase === phase;
      const visible = selected ? expect(text) : expect(text).not;
      visible.toContain(example.hook);
      visible.toContain(example.body);
      if (selected && plan === "Premium") expect(text).toContain(example.extra);
      else expect(text).not.toContain(example.extra);
    }
    expect(Math.abs((await demo.boundingBox()).height - initial.height)).toBeLessThanOrEqual(1);
  }

  async function change(group, from, arrow, to) {
    await radio(group, from).press(arrow);
    await expect(radio(group, to)).toBeFocused();
    const label = group.locator("input:focus + label");
    await expect(label).toBeVisible();
    await expect(label).toContainText(to);
    await expect(label).toHaveCSS("outline-style", "solid");
    await expect(label).toHaveCSS("outline-width", "3px");
  }

  await check("Period", "Premium");
  await change(demo, "Premium", "ArrowLeft", "Free");
  await check("Period", "Free");
  await change(picker, "Period", "ArrowRight", "Ovulation");
  await check("Ovulation", "Free");
  await change(picker, "Ovulation", "ArrowRight", "PMS");
  await check("PMS", "Free");
  await change(demo, "Free", "ArrowRight", "Premium");
  await check("PMS", "Premium");
  await change(picker, "PMS", "ArrowLeft", "Ovulation");
  await check("Ovulation", "Premium");
  await change(picker, "Ovulation", "ArrowLeft", "Period");
  await check("Period", "Premium");
  await expectPageGeometry(page);
}

test("Premium compares plans and links to both official stores", async ({ page }) => {
  await page.goto("/pro");
  await dismissPrivacy(page);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", PRODUCT.siteUrl + "/pro");
  const main = page.getByRole("main");
  const table = main.getByRole("table");
  await expect(table).toBeVisible();
  for (const name of ["Free", "Premium"]) {
    await expect(table.getByRole("columnheader", { name, exact: true })).toBeVisible();
  }
  await expect(main).toContainText(/\b94\b/, { useInnerText: true });
  await expect(main).toContainText(/\bScience\b/i, { useInnerText: true });
  await expect(main.locator("#download")).toBeVisible();
  await expect(table.locator('#pms-support a[href="#start-heading"]')).toBeHidden();
  for (const placement of ["pro-hero", "pro-end"]) {
    const stores = main.locator(`[data-mm-placement="${placement}"]`);
    await expect(stores).toHaveAttribute("data-mm-context", "/pro");
    for (const url of [PRODUCT.appStoreUrl, PRODUCT.playStoreUrl]) {
      await expect(stores.locator(`a[href="${url}"]`)).toBeVisible();
    }
  }
  await checkPreview(page);
});

test.describe("Premium without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("the phone hero offers both stores and a keyboard shortcut to tomorrow’s example", async ({ page }) => {
    await page.goto("/pro");
    await waitForGuideFonts(page);
    const hero = page.locator('section[aria-labelledby="premium-heading"]');
    const preview = hero.getByRole("link", { name: "See a date night example" });
    await expect(hero.getByRole("link", { name: "Compare plans" })).toHaveAttribute("href", "#compare");
    await expect(hero.locator('[data-mm-placement="pro-hero"]')).toBeInViewport({ ratio: 0.99 });
    await expect(preview).toBeInViewport({ ratio: 0.99 });
    await preview.press("Enter");
    await expect(page).toHaveURL("/pro#date-night");
    await expect(page.locator("#date-night-heading")).toBeInViewport();
  });

  test("the targeted reminder row leads to both stores with native keyboard navigation", async ({ page }) => {
    await page.goto("/pro#pms-support");
    const getApp = page.locator("#pms-support").getByRole("link", { name: "Get MoodMap" });
    await expect(getApp).toBeInViewport({ ratio: 0.99 });
    await getApp.press("Enter");
    await expect(page).toHaveURL("/pro#start-heading");
    await expect(page.locator("#start-heading")).toBeInViewport();
    await expect(page.locator('[data-mm-placement="pro-end"]')).toBeInViewport({ ratio: 0.99 });
  });

  test("phase links still reach the native picker so visitors can choose a notification manually", async ({ page }) => {
    await page.goto(TOP_GUIDES[0]);
    await page.locator('main a[href="/pro#phase-pms"]').click();
    const pms = page.locator('label[for="phase-pms"]');
    await expect(pms).toBeInViewport();
    await pms.click();
    await expect(page.getByText(examples[2].extra, { exact: true })).toBeInViewport();
  });

  test("keyboard switches phases and plans independently and opens all four move categories", async ({ page }) => {
    await page.goto("/pro");
    await checkPreview(page);

    const teaser = page.locator("summary").filter({ hasText: "Four Moves for the first day" });
    await expect(page.locator("#moves h2")).toBeHidden();
    await teaser.press("Enter");
    await expect(page.locator("#moves h2")).toBeVisible();
    const moves = page.locator("section#moves details");
    await expect(moves).toHaveCount(4);
    for (const move of await moves.all()) {
      const summary = move.locator("summary");
      if (!(await move.evaluate((el) => el.open))) await summary.press("Enter");
      await expect(move).toHaveAttribute("open", "");
      await summary.press("Enter");
      await expect(move).not.toHaveAttribute("open", "");
    }
    await teaser.press("Enter");
    await expect(page.locator("#moves h2")).toBeHidden();
    await expectPageGeometry(page);
  });

  test("direct links still open Day 1 with native fragment navigation", async ({ page }) => {
    await page.goto("/pro#moves");
    await expect(page.locator("#moves h2")).toBeInViewport();
    await expect(page.locator("#moves details[open]")).toHaveCount(1);
    await expectPageGeometry(page);
  });
});

test("The home FAQ opens Day 1 in the Command Deck through client navigation", async ({ page }) => {
  await page.goto("/");
  await dismissPrivacy(page);
  await page.locator("#command-deck summary").click();
  await page.getByRole("link", { name: "Explore the Command Deck" }).click();
  await expect(page).toHaveURL("/pro#moves");
  await expect(page.locator("#moves h2")).toBeInViewport();
  await expect(page.locator("#moves details[open]")).toHaveCount(1);
});

test("PMS reminder deep links show both plan labels and the relevant row below the site header", async ({ page }) => {
  await page.goto("/pro#pms-support");
  await dismissPrivacy(page);
  await waitForGuideFonts(page);
  const row = page.locator("#pms-support:target");
  await expect(row).toHaveAttribute("data-mm-exposure", "pro-pms-support");
  await expect(row).toHaveCSS("outline-style", "solid");
  await expect(row).toBeInViewport({ ratio: 0.98 });
  await expect.poll(async () => {
    const top = (await row.boundingBox()).y;
    const header = await page.locator("#site-shell > header").boundingBox();
    return top - header.y - header.height;
  }).toBeGreaterThanOrEqual(-1);
  const labels = await row.locator("td").evaluateAll(cells =>
    cells.map(cell => getComputedStyle(cell, "::before").content.replaceAll('"', ""))
  );
  expect(labels).toEqual(["Free", "Premium"]);
  await expect(row).toContainText("six situations", { ignoreCase: true });
  await expect(row).toContainText("phone reminder");
  const cells = row.getByRole("cell");
  await expect(cells.first().getByRole("link")).toHaveAttribute("href", "/learn/support-partner-during-pms#pms-examples");
  const download = cells.last().getByRole("link", { name: "Get MoodMap" });
  await expect(download).toBeInViewport({ ratio: 0.99 });
  await expectPageGeometry(page);
  await download.click();
  await expect(page).toHaveURL("/pro#start-heading");
  await expect(page.locator('[data-mm-placement="pro-end"]')).toBeInViewport({ ratio: 0.99 });
});

test("cycle guide links open the matching notification without sending the phase in analytics", async ({ page, analyticsCalls }) => {
  const guide = TOP_GUIDES[0];
  await page.goto(guide);
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  for (const { phase, hook, extra } of examples) {
    const id = phase.toLowerCase();
    const windowId = id === "period" ? "menstruation" : id;
    const fragment = `#window-${windowId}`;
    const navigation = page.getByRole("navigation", { name: "Jump to a cycle window" });
    await navigation.locator(`a[href="${fragment}"]`).click();
    await expect(page.locator(fragment)).toBeInViewport();
    const href = `/pro#phase-${id}`;
    const link = page.locator(`main a[href="${href}"]`);
    await expect(link).toHaveAccessibleName(/notification/i);
    await expect(link).toHaveAttribute("data-mm-placement", "guide-preview");
    await link.click();
    await expect(page).toHaveURL(href);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", PRODUCT.siteUrl + "/pro");
    await expect(page.locator(`#phase-${id}`)).toBeChecked();
    await expect(page.locator("[data-phase-art]:visible")).toHaveAttribute("data-phase-art", id);
    await expect(page.getByText(hook, { exact: true })).toBeInViewport();
    await expect(page.getByText(extra, { exact: true })).toBeVisible();
    await waitForGuideFonts(page);
    const topLabel = page.locator('label[for="phase-ovulation"]');
    await expect.poll(async () => {
      const header = await page.locator("#site-shell > header").boundingBox();
      return (await topLabel.boundingBox()).y - header.height;
    }).toBeGreaterThanOrEqual(0);
    await page.goBack();
    await expect(page).toHaveURL(guide + fragment);
    await expect(link).toBeVisible();
  }
  await expect.poll(() => events(analyticsCalls, "premium_click").length).toBe(examples.length);
  for (const [, , params] of events(analyticsCalls, "premium_click")) {
    expect(params).toMatchObject({ placement: "guide-preview", content_path: guide });
  }
  expect(JSON.stringify(analyticsCalls)).not.toMatch(/#phase-|phase-pms|phase-ovulation|phase-period/);
});

test.describe("Premium on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("direct links, refresh and history select the intended phase without locking the controls", async ({ page }) => {
    await page.goto("/pro#phase-pms");
    await dismissPrivacy(page);
    const pms = page.locator("#phase-pms");
    const ovulation = page.locator("#phase-ovulation");
    await expect(pms).toBeChecked();
    await expect(page.locator('label[for="phase-ovulation"]')).toBeInViewport({ ratio: 1 });
    await expect(page.getByText(examples[2].extra, { exact: true })).toBeInViewport();
    await pms.press("ArrowLeft");
    await expect(ovulation).toBeChecked();
    await page.reload();
    await expect(pms).toBeChecked();
    await page.goto("/pro#phase-ovulation");
    await expect(ovulation).toBeChecked();
    await page.goBack();
    await expect(pms).toBeChecked();
    await page.goForward();
    await expect(ovulation).toBeChecked();
    await page.locator('label[for="preview-free"]').click();
    await expect(page.getByText("Premium adds practical advice to this notification.")).toBeVisible();
    await expectPageGeometry(page);
  });
});

test.describe("Date night from the server HTML", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("the example distinguishes today's free insight, paid depth and four different Moves", async ({ page }) => {
    await page.goto("/pro#date-night");
    const section = page.locator("#date-night");
    await expect(section.locator("h2")).toBeInViewport();
    await expect(section).toContainText("booking dinner for tomorrow");
    await expect(section.locator('[data-mm-exposure="pro-date-night"]')).toBeInViewport({ ratio: 0.5 });
    const readings = section.getByRole("group", { name: "Compare Free and Premium readings" });
    const pane = readings.locator(":scope > div:visible");
    await expect(pane).toHaveCount(1);
    await expect(pane).toContainText("Why might now be the perfect time");
    await expect(pane).toContainText("The quiet might be why");
    await readings.getByRole("radio", { name: "Risk" }).press("ArrowRight");
    await expect(pane).toContainText("quietest table in town");
    await expect(pane).toContainText("Try the slow dance");
    await readings.getByRole("radio", { name: "Hormones" }).check();
    await expect(pane).toContainText("A closer look");
    await expect(pane).toContainText("Why can the same noise feel different tonight?");
    const paidExcerpt = pane.getByText(/GABA-A receptors at synapses/);
    await expect(paidExcerpt).toBeHidden();
    await pane.getByText("Give me the science", { exact: true }).press("Enter");
    await expect(pane.locator("details").first().locator("p").last()).toBeVisible();
    await expect(paidExcerpt).toBeHidden();
    await pane.getByText("Explore the science", { exact: true }).press("Enter");
    await expect(paidExcerpt).toBeVisible();
    const moves = section.getByRole("group", { name: "Try four date night Moves" });
    for (const lane of ["PLAN", "READ", "BOND", "SELF"]) {
      await moves.getByRole("radio", { name: lane }).check();
      const move = moves.locator(":scope > div:visible");
      await expect(move).toHaveCount(1);
      await expect(move).toContainText(lane === "PLAN" ? "free Move" : "Premium");
      await move.locator("summary").press("Enter");
      await expect(move.locator("details p").first()).toBeVisible();
    }
    await expect(section.locator('[data-mm-placement="pro-date-night"] a')).toHaveCount(2);
    await expectPageGeometry(page);
  });
});
