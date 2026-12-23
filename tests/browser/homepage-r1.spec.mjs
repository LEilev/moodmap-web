import { test, expect, expectRadioFocus, dismissPrivacy, expectPageGeometry, events } from "./fixtures.mjs";
import { HOME_METADATA } from "../../src/lib/product.js";

const heroPlacement = '[data-mm-placement="home-hero"].mm-store-row';
const endPlacement = '[data-mm-placement="home-end"].mm-store-row';
const appleDestination = "https://apps.apple.com/app/id6746102626";
const androidDestination = "https://play.google.com/store/apps/details?id=com.eilev.moodmapnextgen";

test("Homepage explains the daily Move and keeps the interactive cycle, metadata and both download paths", async ({ page }) => {
  await page.goto("/");
  await dismissPrivacy(page);
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Her cycle. Your next move.");
  await expect(main.locator('[aria-labelledby="home-heading"]')).toContainText("Free cycle tracking and daily hormone insights. Get one Move a day and see why it helps. She doesn’t need the app.");
  expect(await main.locator("section").count()).toBeLessThanOrEqual(6);
  await expect(main.locator("details")).toHaveCount(5);
  await expect(main.locator("details[open]")).toHaveCount(0);
  await expect(main.locator("#how-it-works ol > li")).toHaveCount(3);
  const example = main.locator('[data-home-preview="illustrative"]');
  await expect(example).toHaveCount(1);
  await expect(example).toHaveAccessibleName("Example guidance for a 28-day cycle");
  const artwork = example.getByRole("img", { name: /Two smiling ovals hugging/ });
  await expect(artwork).toBeVisible();
  await expect.poll(() => artwork.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(example.getByText("A little closer")).toBeVisible();
  const choices = example.getByRole("radio");
  await expect(choices).toHaveCount(4);
  await expect(choices.first()).toBeChecked();
  for (const [index, text] of ["The cramps may still be there", "Plan that date", "Hold her gaze", "dishes"].entries()) {
    await choices.nth(index).check();
    await expect(example.locator("figcaption > div:visible")).toHaveCount(1);
    await expect(example.locator("figcaption > div:visible")).toContainText(text);
  }
  await main.locator("#premium summary").click();
  await expect(main.locator("#premium")).toContainText("Today’s full hormone explanation is free.");
  await expect(main.locator("#premium")).toContainText("short Daily Brief");
  await expect(main.locator("#premium")).toContainText("one thing to watch for in the Risk Assessment");
  await expect(main.locator("#premium")).toContainText("up to three notes");
  await expect(main.locator("#premium")).toContainText("one-time reminder");
  await expect(main.locator("#premium")).toContainText("18 core answers");
  await main.locator("#premium summary").click();

  await expect(page).toHaveTitle(HOME_METADATA.title);
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(new URL(canonical).href).toBe("https://moodmap-app.com/");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", HOME_METADATA.description);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", HOME_METADATA.title);
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", HOME_METADATA.description);
  for (const placement of [heroPlacement, endPlacement]) {
    const row = main.locator(placement);
    await expect(row.getByRole("link")).toHaveCount(2);
    await expect(row.getByRole("link", { name: /App Store\s*Download for iPhone/ })).toHaveAttribute("href", appleDestination);
    await expect(row.getByRole("link", { name: /Google Play\s*Get on Google Play/ })).toHaveAttribute("href", androidDestination);
  }
  const schema = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) => nodes.map((node) => JSON.parse(node.textContent)).find((item) => item["@type"] === "MobileApplication"));
  expect(schema.image).toBe("https://moodmap-app.com/home/little-closer.jpg");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", schema.image);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", schema.image);
  expect(schema.name).toBe("MoodMap Period Tracker for Men");
  expect(schema.alternateName).toBe("MoodMap");
  await expect(page.locator('meta[name="application-name"]')).toHaveAttribute("content", schema.name);
  await expect(page.locator("footer")).toContainText(schema.name);
  expect(schema.operatingSystem).toBe("iOS, Android");
  expect(schema).not.toHaveProperty("aggregateRating");
  await expectPageGeometry(page);
});

test("Phone download controls remain above privacy choices and work with keyboard and enlarged text", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const privacyHeading = page.getByRole("heading", { name: "Your privacy choices", exact: true });
  await expect(privacyHeading).toBeVisible();
  const storeControls = page.locator(heroPlacement).getByRole("link");
  const definition = page.getByText("Understand how hormones can affect her mood, energy and desire.", { exact: true });
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    for (const element of [definition, ...await storeControls.all()]) {
      await expect(element).toBeInViewport({ ratio: 1 });
    }
    const unobscured = await definition.evaluate((paragraph) => {
      const panel = document.querySelector(".mm-privacy-panel");
      const bottom = Math.min(window.innerHeight, panel.getBoundingClientRect().top);
      const links = Array.from(document.querySelectorAll('[data-mm-placement="home-hero"].mm-store-row a'));
      return [paragraph, ...links].every((element) => element.getBoundingClientRect().bottom <= bottom);
    });
    expect(unobscured, "the full product explanation and both downloads must fit above privacy choices at " + viewport.width + " × " + viewport.height).toBe(true);
  }
  const example = page.locator("[data-home-preview] figcaption");
  await expect(example).toContainText("How’s the pain?");
  const sampleBottom = await example.evaluate((node) => node.getBoundingClientRect().bottom);
  expect(sampleBottom).toBeLessThanOrEqual(660);
  expect(sampleBottom).toBeLessThanOrEqual(await page.locator(".mm-privacy-panel").evaluate((node) => node.getBoundingClientRect().top));

  await page.getByRole("button", { name: "Choose", exact: true }).click();
  const privacyPanel = page.getByRole("region", { name: "Your privacy choices", exact: true });
  await expect(privacyPanel).toContainText("Optional analytics help improve MoodMap. Optional referral tracking helps credit the partner who shared a link.");
  const trackingOptions = privacyPanel.getByRole("checkbox");
  await expect(trackingOptions).toHaveCount(2);
  for (const option of await trackingOptions.all()) await expect(option).not.toBeChecked();

  const essentialOnly = page.getByRole("button", { name: "Essential only", exact: true });
  await essentialOnly.focus();
  await essentialOnly.press("Enter");
  await expect(privacyHeading).toBeHidden();
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  const iphone = storeControls.nth(0);
  const android = storeControls.nth(1);
  await iphone.focus();
  await expect(iphone).toBeFocused();
  await iphone.press("Tab");
  await expect(android).toBeFocused();
  const outline = await android.evaluate((link) => {
    const style = getComputedStyle(link);
    return style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0;
  });
  expect(outline, "keyboard focus should have a visible outline").toBe(true);
  await android.press("Tab");
  const phases = page.getByRole("radio");
  await expect(phases.first()).toBeFocused();
  await phases.first().press("ArrowRight");
  await expectRadioFocus(phases.nth(1));
  await expect(phases.nth(1)).toBeChecked();
  await phases.nth(1).press("Tab");
  const pause = page.getByRole("checkbox", { name: "Pause ring animation" });
  await expect(pause).toBeFocused();
  await pause.press("Space");
  await expect(pause).toBeChecked();
  await pause.press("Tab");
  await expect(page.getByRole("link", { name: "Full setup guide", exact: true })).toBeFocused();
  await expectPageGeometry(page);
});

test("Homepage final store click preserves consented placement and platform attribution", async ({ page, analyticsCalls }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  await expect.poll(() => events(analyticsCalls, "page_view").length).toBe(1);
  await page.locator(endPlacement).locator('a[href*="play.google.com"]').click();
  await expect.poll(() => events(analyticsCalls, "store_click").length).toBe(1);
  expect(events(analyticsCalls, "store_click")[0][2]).toMatchObject({ platform: "android", placement: "home-end", content_path: "/", page_path: "/" });
});

for (const { placement, anchor, name, faq } of [
  { placement: "home-free-premium", anchor: "#date-night", name: "See a date night example" },
  { placement: "home-premium", anchor: "#compare", name: "Compare Free and Premium", faq: true },
]) {
  test("Homepage Premium link records its placement and reaches " + anchor, async ({ page, analyticsCalls }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
    await expect.poll(() => events(analyticsCalls, "page_view").length).toBe(1);
    if (faq) await page.locator("#upgrade summary").click();
    const link = page.locator("#product").getByRole("link", { name, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "/pro" + anchor);
    await link.click();
    await expect(page).toHaveURL("/pro" + anchor);
    await expect(page.locator(anchor + " h2").first()).toBeInViewport();
    await expect.poll(() => events(analyticsCalls, "premium_click").length).toBe(1);
    expect(events(analyticsCalls, "premium_click")[0][2]).toMatchObject({
      placement, content_path: "/", page_path: "/",
    });
    expect(events(analyticsCalls, "store_click")).toHaveLength(0);
  });
}

test("Cycle examples and answers work without JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 360, height: 740 } });
  try {
    await page.goto("http://127.0.0.1:4173/");
    await page.getByRole("radio").last().check();
    await expect(page.locator("figcaption > div:visible")).toContainText("dishes");
    const product = page.locator("#product");
    await expect(product.locator("details[open]")).toHaveCount(0);
    const benefits = product.locator('ul[aria-labelledby="more-heading"] > li');
    await expect(benefits.locator("h3:visible")).toHaveText([
      "Cycle calendar", "Hormones", "Your daily Move", "Daily notifications", "PMS guidance", "Science",
    ]);
    await expect(benefits.locator("p:visible")).toHaveCount(6);
    await expect(benefits.last()).toContainText("Search 94 questions and read 18 core answers.");
    await expect(product.locator("#final-download")).toContainText("Free for as long as you like. No account required.");
    await expect(product.getByRole("heading", { name: "Date night tomorrow?" })).toBeVisible();
    await expect(product.locator('a[href="/pro#date-night"]')).toBeVisible();
    await product.locator("#upgrade summary").click();
    await expect(product.locator('a[href="/pro#compare"]')).toBeVisible();
    await page.locator("#command-deck summary").click();
    await expect(page.locator("#command-deck a")).toBeVisible();
    await expectPageGeometry(page);
  } finally {
    await page.close();
  }
});

test("Phase colors, continuous motion, pause and reduced motion stay independent", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await dismissPrivacy(page);
  const ring = page.locator("figure fieldset");
  const motion = ring.getByRole("checkbox", { name: "Pause ring animation" });
  const controls = ring.getByRole("radio");
  const center = ring.locator("img").locator("..");
  const readMotion = () => ring.evaluate((el) => {
    const style = getComputedStyle(el, "::before");
    return [style.animationDuration, style.animationIterationCount, style.animationPlayState];
  });
  await expect(page.locator("h1 em")).toHaveCSS("color", "rgb(188, 70, 46)");
  const running = await readMotion();
  expect(running[0]).toBe("1.4s, 15s");
  expect(running[1]).toBe("1, infinite");
  await motion.check();
  expect((await readMotion())[2]).toMatch(/^paused(, paused)?$/);
  const colors = ["243, 223, 213", "199, 229, 206", "248, 228, 174", "229, 217, 237"];
  for (const [index, color] of colors.entries()) {
    await controls.nth(index).click();
    await expect(center).toHaveCSS("background-color", "rgb(" + color + ")");
    await expect(motion).toBeChecked();
  }
  await motion.uncheck();
  expect(await readMotion()).toEqual(running);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(motion).toBeHidden();
  expect(await ring.evaluate((el) => getComputedStyle(el, "::before").animationName)).toBe("none");
  await controls.nth(1).check();
  await expect(center).toHaveCSS("background-color", "rgb(199, 229, 206)");
});
