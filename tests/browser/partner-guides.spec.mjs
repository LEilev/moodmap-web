import { test, expect, expectRadioFocus, expectPageGeometry, dismissPrivacy, waitForGuideFonts } from "./fixtures.mjs";

test.describe("Partner illustrations without JavaScript", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "no-preference", viewport: { width: 320, height: 820 } });

  test("illustrations loop until paused, keep their state through phase changes and respect reduced motion", async ({ page }) => {
    await page.goto("/pro");
    const motion = page.getByRole("checkbox", { name: "Pause illustration animation" });
    const pause = motion.locator("..");
    const art = page.locator("[data-phase-art]:visible");
    await expect(art).toHaveCSS("animation-iteration-count", "infinite");
    const bounds = await pause.boundingBox();
    for (const label of await page.locator("[data-phase-picker] label").all()) {
      const rect = await label.boundingBox();
      expect(bounds.y + bounds.height <= rect.y || bounds.x + bounds.width <= rect.x).toBe(true);
    }
    await pause.click();
    for (const phase of ["ovulation", "pms", "period"]) {
      await page.locator(`label[for="phase-${phase}"]`).click();
      await expect(art).toHaveAttribute("data-phase-art", phase);
      await expect(art).toHaveCSS("animation-play-state", "paused");
      await expect(art).toHaveCSS("animation-iteration-count", "infinite");
    }
    await motion.press("Space");
    await expect(art).toHaveCSS("animation-play-state", "running");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(art).toHaveCSS("animation-name", "none");
    await expect(pause).toBeHidden();
  });

  test("the Flo guide demos all four lanes without layout shifts or JavaScript", async ({ page }) => {
    await page.goto("/learn/moodmap-vs-flo-for-partners");
    const deck = page.locator("[data-guide-choice]");
    await waitForGuideFonts(page);
    const height = (await deck.boundingBox()).height;
    for (const lane of ["PLAN", "READ", "BOND", "SELF"]) {
      const radio = deck.getByRole("radio", { name: lane, exact: true });
      await expect(radio).toBeChecked();
      const example = deck.locator(`[data-move="${lane}"]`);
      await expect(example.getByText("WHY", { exact: true })).toBeVisible();
      await expect(deck.locator("[data-move]:visible")).toHaveCount(1);
      expect((await deck.boundingBox()).height).toBe(height);
      if (lane !== "SELF") await radio.press("ArrowRight");
    }
    for (const lane of ["BOND", "READ", "PLAN"]) {
      await page.keyboard.press("ArrowLeft");
      const radio = deck.getByRole("radio", { name: lane, exact: true });
      await expect(radio).toBeChecked();
      await expectRadioFocus(radio);
    }
    await expect(deck.getByText("Bring the date home.")).toBeVisible();
    await expect(page.locator("main table tbody tr")).toHaveCount(6);
    await expect(page.locator('#sources a[href^="https://help.flo.health/"]')).toHaveCount(6);
    await expect(page.locator("#sources li")).toHaveCount(11);
    await expect(page.locator("[data-price-check]")).toHaveCount(0);
    await expectPageGeometry(page);
  });

  test("all four example Moves include a WHY and open one at a time", async ({ page }) => {
    await page.goto("/pro");
    await page.locator("summary").filter({ hasText: "Four Moves for the first day" }).click();
    const moves = page.locator("#moves details");
    await expect(moves).toHaveCount(4);
    await expect(moves.first()).toHaveAttribute("open", "");
    for (const move of await moves.all()) {
      if (!await move.evaluate(node => node.open)) await move.locator("summary").click();
      await expect(page.locator("#moves details[open]")).toHaveCount(1);
      await expect(move.getByText("WHY", { exact: true })).toBeVisible();
    }
  });
});

test("the Flo guide compares local renewal prices in either direction", async ({ page }) => {
  await page.goto("/learn/moodmap-vs-flo-for-partners");
  await dismissPrivacy(page);
  const tool = page.locator("[data-price-check]");
  await tool.locator("summary").click();
  const moodMap = tool.getByLabel("MoodMap Premium");
  const flo = tool.getByLabel("Flo Premium");
  const result = tool.locator("output");
  await moodMap.fill("9,99");
  await flo.fill("19,98");
  await expect(result).toContainText("MoodMap costs 50% less than Flo. You save 9,99");
  await flo.fill("9.99");
  await expect(result).toContainText("Both plans cost the same");
  await flo.fill("0");
  await expect(result).toContainText("Flo costs 100% less than MoodMap");
  await moodMap.fill("1,200");
  await expect(moodMap).toHaveAttribute("aria-invalid", "true");
  await expect(result).toContainText("Skip currency symbols");
  await expectPageGeometry(page);
});
