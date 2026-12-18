import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import config from "../next.config.mjs";
import { PRODUCT, PUBLIC_PAGES } from "../src/lib/product.js";
import { syncPublicContent } from "../scripts/sync-public-content.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const exists = (file) => existsSync(path.join(root, file));
const read = (file) => readFileSync(path.join(root, file), "utf8");
const aliasPairs = [
  ["/premium", "/pro"],
  ["/how-moodmap-works", "/learn/period-tracking-for-men#daily-guidance"],
  ["/learn/how-moodmap-works", "/learn/period-tracking-for-men#daily-guidance"],
  ["/learn/cycle-aware-relationship-timing", "/learn/menstrual-cycle-phases-for-partners#support"],
  ["/learn/menstrual-cycle-day-by-day-for-partners", "/learn/menstrual-cycle-phases-for-partners#cycle-variation"],
  ["/learn/pms-relationship-timing", "/learn/support-partner-during-pms#what-to-avoid"],
  ["/learn/why-moodmap", "/learn/period-tracking-for-men#daily-guidance"],
  ["/learn/moodmap-glossary", "/support#app-terms"],
];

test("retired Partner Mode and Kudos APIs are absent", () => {
  const api = readdirSync(path.join(root, "src/app/api"), { recursive: true }).map((name) => name.replaceAll("\\", "/"));
  assert.deepEqual(api.filter((name) => /^(partner-[^/]+|kudos)\/.*route\.js$/.test(name)), []);
  for (const file of ["src/lib/partner-disabled.js", "src/lib/validate.js", "src/lib/date.js", "src/lib/etag.js", "src/app/api/_utils/sanitizeEtag.js", "src/app/utils/getFeatureFlags.js"]) {
    assert.equal(exists(file), false, `Retired file: ${file}`);
  }
});

test("active affiliate, checkout, payment, recovery and version services remain", () => {
  for (const file of [
    "src/app/partner/page.js", "src/pages/buy.js", "src/pages/account.js",
    "src/app/activate/page.js", "src/app/thanks/page.js",
    "src/app/api/health/route.js", "src/app/api/version/route.js",
    "src/app/api/influencer/unsubscribe/route.js", "src/app/api/influencer/webhook/route.js",
    "src/pages/api/stripe-webhook.js", "src/pages/api/redeem-web-purchase.js",
    "src/pages/api/recover-web-purchase.js", "src/lib/redis.js",
    "src/lib/redis-dedupe.js", "src/lib/payment-redis.js", "src/lib/stripe-fulfillment.js",
  ]) assert.ok(exists(file), `Missing service: ${file}`);
});

test("product aliases permanently redirect to existing canonical pages", async () => {
  const redirects = await config.redirects();
  for (const [source, destination] of aliasPairs) {
    assert.deepEqual(redirects.filter((entry) => entry.source === source), [{ source, destination, permanent: true }]);
    const [canonical] = destination.split("#");
    assert.ok(exists(`src/app${canonical}/page.js`));
    assert.equal(exists(`src/app${source}/page.js`), false, source);
    assert.ok(!redirects.some((entry) => entry.source === canonical));
    assert.ok(PUBLIC_PAGES.some((page) => page.path === canonical));
    assert.ok(!PUBLIC_PAGES.some((page) => page.path === source));
    assert.ok(!read("public/sitemap.xml").includes(`<loc>${PRODUCT.siteUrl}${source}</loc>`));
  }
});

test("all indexed public pages retain their source routes", () => {
  assert.equal(PUBLIC_PAGES.length, 21);
  for (const { path: slug } of PUBLIC_PAGES) {
    assert.ok(exists(`src/app${slug === "/" ? "" : slug}/page.js`), `Missing canonical page: ${slug}`);
  }
});

test("public product mirrors agree with current purchase information", async () => {
  assert.deepEqual(await syncPublicContent({ check: true }), []);
  for (const file of ["public/llms.txt", "public/.well-known/llms.txt", "public/llms-full.txt"]) {
    assert.ok(read(file).includes(PRODUCT.webPurchaseSummary));
  }
  assert.ok(read("src/app/support/page.js").includes("PRODUCT.webPurchaseSummary"));
  assert.ok(read("src/app/terms/page.js").includes("PRODUCT.webPurchaseSummary"));
});

test("the current guide library has no stale vocabulary, analytics paths or links", async () => {
  const { safePagePath } = await import("../src/lib/site-analytics.mjs");
  const publicText = ["public/llms.txt", "public/llms-full.txt", "public/.well-known/llms.txt", "public/sitemap.xml"];
  const sources = readdirSync(path.join(root, "src"), { recursive: true })
    .filter((file) => /\.(?:[cm]?js|jsx|tsx)$/.test(file)).map((file) => path.join("src", file));
  for (const file of [...sources, ...publicText]) {
    const text = read(file);
    assert.doesNotMatch(text, /\b(?:Risk Radar|Cycle Intelligence|Day Brief|Timing Alerts|Cycle Signal)\b/i, file);
    for (const [oldPath] of aliasPairs.filter(([old]) => old.startsWith("/learn/"))) {
      assert.ok(!text.includes(oldPath), file + " links to " + oldPath);
    }
  }
  for (const { path: slug } of PUBLIC_PAGES) {
    assert.equal(safePagePath(slug), slug);
  }
  for (const [oldPath] of aliasPairs) {
    assert.equal(safePagePath(oldPath), "/other");
  }
});

test("public copy and structured data keep personal contact details off marketing pages", () => {
  const marketing = [
    "src/app/about/page.js", "src/app/seo.js", "src/lib/product.js", "public/support.html",
    "public/llms.txt", "public/.well-known/llms.txt", "public/llms-full.txt",
  ];
  for (const file of marketing) {
    const text = read(file);
    assert.doesNotMatch(text, /\bfounder\b|independent app by|developer and publisher|#maker|tel:\+|discord\.gg/i, file);
  }
  assert.match(read("public/support.html"), /href="\/support"/);
});
