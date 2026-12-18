import { test, expect, expectPageGeometry } from "./fixtures.mjs";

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

  test("the Flo comparison recommends either setup and keeps source links readable on a narrow phone", async ({ page }) => {
    await page.goto("/learn/moodmap-vs-flo-for-partners");
    const group = page.locator("[data-guide-choice]");
    const solo = group.getByRole("radio", { name: "My phone only" });
    await expect(solo).toBeChecked();
    await expect(group.getByText("Try MoodMap")).toBeVisible();
    await solo.press("ArrowRight");
    await expect(group.getByText("Try Flo for Partners")).toBeVisible();
    await expect(group.getByText("Try MoodMap")).toBeHidden();
    await expect(page.locator("main table tbody tr")).toHaveCount(4);
    await expect(page.locator('#sources a[href^="https://help.flo.health/"]')).toHaveCount(5);
    await expectPageGeometry(page);
  });

  test("all four example Moves include a WHY and open one at a time", async ({ page }) => {
    await page.goto("/pro");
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
