import { test, expect, dismissPrivacy } from "./fixtures.mjs";

test("only the logo heart beats and the home link stays still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/learn");
  for (const area of [".mm-site-header", ".mm-site-footer"]) {
    const link = page.locator(area).getByRole("link", { name: "MoodMap home" });
    await expect(link).toHaveAttribute("href", "/");
    const mark = link.locator(".mm-brand-mark");
    await expect(mark).toHaveAttribute("aria-hidden", "true");
    const heart = mark.locator(".mm-brand-heart");
    await expect(heart).toHaveCSS("animation-duration", "4s");
    await expect(heart).toHaveCSS("animation-iteration-count", "infinite");
    const sizes = await heart.evaluate((node) => {
      const [beat] = node.getAnimations();
      beat.pause();
      return [0, 520, 760, 960, 2000].map((time) => {
        beat.currentTime = time;
        const rect = node.getBoundingClientRect();
        return { width: rect.width, bottom: rect.bottom, logo: node.ownerSVGElement.getBoundingClientRect().width };
      });
    });
    const [rest, first, between, second, end] = sizes;
    expect(first.width).toBeGreaterThan(second.width);
    expect(second.width).toBeGreaterThan(between.width);
    expect(end.width).toBeCloseTo(rest.width, 2);
    for (const size of sizes) {
      expect(size.bottom).toBeCloseTo(rest.bottom, 1);
      expect(size.logo).toBe(rest.logo);
    }
  }
});

test("reduced motion keeps all logo hearts still, including the mobile menu and service pages", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await dismissPrivacy(page);
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  const hearts = page.locator(".mm-brand-heart");
  await expect(hearts).toHaveCount(3);
  for (const heart of await hearts.all()) await expect(heart).toHaveCSS("animation-name", "none");

  for (const route of ["/account", "/buy?type=monthly"]) {
    await page.goto(route);
    await expect(page.locator(".mm-handoff-brand")).toHaveAttribute("href", "/");
    await expect(hearts).toHaveCSS("animation-name", "none");
  }
});
