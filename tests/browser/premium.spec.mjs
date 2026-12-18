import { test, expect, dismissPrivacy, expectPageGeometry } from "./fixtures.mjs";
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
    phase: "PMS", hook: "DON'T BREATHE",
    body: "Before her period, some women find sounds like chewing harder to tolerate.",
    extra: "If she's overloaded, kill the noise, not the conversation.",
  },
];

async function checkPreview(page) {
  await page.evaluate(() => document.fonts.ready);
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
    const label = group.locator("input:focus-visible + label");
    await expect(label).toBeVisible();
    await expect(label).toContainText(to);
    await expect(label).not.toHaveCSS("outline-style", "none");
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

  test("keyboard switches phases and plans independently and opens all four move categories", async ({ page }) => {
    await page.goto("/pro");
    await checkPreview(page);

    const moves = page.locator("section#moves details");
    await expect(moves).toHaveCount(4);
    for (const move of await moves.all()) {
      const summary = move.locator("summary");
      if (!(await move.evaluate((el) => el.open))) await summary.press("Enter");
      await expect(move).toHaveAttribute("open", "");
      await summary.press("Enter");
      await expect(move).not.toHaveAttribute("open", "");
    }
    await expectPageGeometry(page);
  });
});
