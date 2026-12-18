import { test, expect, dismissPrivacy, expectPageGeometry, events } from "./fixtures.mjs";
import { sanitizeAnalyticsEvent } from "../../src/lib/site-analytics.mjs";

const explain = "/learn/explain-pms-to-your-boyfriend";
const app = "/learn/cycle-app-for-my-boyfriend";
const help = "/learn/help-without-asking";
const after = "?ref=private&utm_content=ignore#message";

test("guide actions only count the event, never the message or option", () => {
  for (const name of ["guide_copy", "guide_share"]) {
    expect(sanitizeAnalyticsEvent(name, { text: "private", context: app, choice: 1, href: after })).toEqual({});
  }
});

test("copy produces a fixed text and the matching link to his guide", async ({ page }) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: async text => { window.copied = text; }
    } });
  });
  for (const path of [explain, app, help]) {
    await page.goto(path + (path === explain ? after : "?q=private"));
    if (path === explain) await dismissPrivacy(page);
    await expectPageGeometry(page);
    const cards = page.locator("[data-guide-message]");
    await expect(cards).toHaveCount(path === app ? 2 : 1);
    for (const card of await cards.all()) {
      const options = card.getByRole("group").getByRole("button");
      if (path === explain) await expect(options).toHaveCount(3);
      for (let i = 0; i < Math.max(1, await options.count()); i++) {
        if (path === explain) {
          await options.nth(i).click();
          await expect(options.nth(i)).toHaveAttribute("aria-pressed","true");
        }
        const preview = await card.getByRole("link").getAttribute("href");
        const text = await card.locator('[aria-live="polite"]').innerText();
        await card.getByRole("button", { name: "Copy text & link" }).click();
        await expect(card.getByRole("status")).toContainText("Paste");
        expect(await page.evaluate(() => window.copied)).toEqual(text + "\n\nhttps://moodmap-app.com" + preview);
        expect(preview).toMatch(/^\/learn\/[a-z-]+#[a-z-]+$/);
      }
    }
  }
});

test("native share, cancel and permission fallback keep the visitor in control", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: async data => {
      if (window.shared) throw new DOMException("Dismissed","AbortError");
      window.shared = data;
    }});
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.goto(explain + after);
  await dismissPrivacy(page);
  const card = page.locator("[data-guide-message]");
  await card.getByRole("button", { name: "Quiet" }).click();
  const share = card.getByRole("button", { name: "Share", exact: true });
  await share.click();
  await expect(card.getByRole("status")).toContainText("closed");
  const payload = await page.evaluate(() => window.shared);
  expect(payload.url).toBe("https://moodmap-app.com/learn/support-partner-during-pms#what-pms-can-feel-like");
  expect(payload.text).toContain("TV");
  await share.click();
  await expect(card.getByRole("status")).toBeEmpty();
  await card.getByRole("button", { name: "Copy text & link" }).click();
  await expect(card.getByRole("textbox")).toHaveValue(payload.text + "\n\n" + payload.url);
  await card.getByRole("link").click();
  await expect(page).toHaveURL(/support-partner-during-pms#what-pms-can-feel-like$/);
  await expect(page.locator("#what-pms-can-feel-like h2")).toBeInViewport();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("a readable text and working link remain", async ({ page }) => {
    await page.goto(explain);
    const card = page.locator("[data-guide-message]");
    await expect(card).toContainText("ten minutes");
    await expect(card.getByRole("button")).toHaveCount(0);
    await card.getByRole("link").click();
    await expect(page).toHaveURL(/support-partner-during-pms#listen$/);
  });
});

test("with opt-in, count a copy and a share without logging which text she chose", async ({ page, analyticsCalls }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: async () => {} });
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => {} } });
  });
  await page.goto(explain + after);
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  const card = page.locator("[data-guide-message]");
  await card.getByRole("button", { name: "Take over" }).click();
  await card.getByRole("button", { name: "Copy text & link" }).click();
  await card.getByRole("button", { name: "Share", exact: true }).click();
  for (const name of ["guide_copy", "guide_share"]) {
    await expect.poll(() => events(analyticsCalls, name).length).toBe(1);
    const hit = events(analyticsCalls, name)[0][2];
    expect(hit.page_path).toBe(explain);
    expect(JSON.stringify(hit)).not.toMatch(/dishes|dinner|take over|what-helps|private|utm_content|#message/i);
  }
});
