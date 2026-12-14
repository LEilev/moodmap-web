import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HOME_METADATA, PRODUCT, PUBLIC_PAGES, CONTENT_UPDATES, FREE_FEATURES, PREMIUM_FEATURES } from "../src/lib/product.js";
import { REFERENCES as CYCLE_REFERENCES } from "../src/app/learn/menstrual-cycle-phases-for-partners/guideData.js";
import { REFERENCES as TRACKER_REFERENCES } from "../src/app/learn/period-tracking-for-men/guideData.js";
import { syncPublicContent } from "../scripts/sync-public-content.mjs";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const home = read("src/app/page.js");
const store = read("src/components/StoreButtons.js");

test("Homepage R1 retains official identity and uses homepage-specific search and sharing metadata", () => {
  assert.equal(HOME_METADATA.title, "MoodMap – Menstrual Cycle App for Men");
  assert.match(HOME_METADATA.description, /period tracker for men/i);
  assert.equal(PRODUCT.name, "MoodMap: Relationship Timing");
  assert.match(home, /title: \{ absolute: HOME_METADATA.title \}/);
  assert.match(home, /alternates: \{ canonical: "\/" \}/);
  assert.match(home, /openGraph: \{/);
  assert.match(home, /twitter: \{/);
  assert.match(home, /mobileApplicationJsonLd\("\/"\)/);
  assert.match(home, /Understand<br \/>her cycle\.<br \/><em>Show up better\.<\/em>/);
  assert.match(home, /MoodMap is a period tracker for men/);
  assert.equal(CONTENT_UPDATES["/"], "2026-12-14");
  assert.equal(PUBLIC_PAGES.find(({path}) => path === "/").description, HOME_METADATA.description);
});

test("Homepage links to locked guides and explains the evidence without claiming clinical validation", () => {
  assert.equal(CYCLE_REFERENCES.length, 31);
  assert.equal(TRACKER_REFERENCES.length, 6);
  assert.match(home, /CYCLE_REFERENCES\.length/);
  assert.match(home, /TRACKER_REFERENCES\.length/);
  for (const path of ["/learn/menstrual-cycle-phases-for-partners", "/learn/period-tracking-for-men", "/learn/why-moodmap", "/intelligence", "/pro", "/privacy-policy"]) {
    assert.ok(home.includes(`href="${path}"`), path);
    assert.ok(PUBLIC_PAGES.some((page) => page.path === path), path);
  }
  assert.match(home, /Relationship suggestions are MoodMap’s editorial applications/);
  assert.equal(CONTENT_UPDATES["/learn/menstrual-cycle-phases-for-partners"], "2026-12-13");
  assert.equal(CONTENT_UPDATES["/learn/period-tracking-for-men"], "2026-12-14");
});

test("The daily preview is clearly illustrative and shows the complete feature vocabulary", () => {
  for (const label of ["Hormones", "Daily Brief", "Risk Radar", "Cycle Calendar & Intelligence", "Notifications", "PLAN", "READ", "BOND", "SELF"]) assert.ok(home.includes(`"${label}"`), label);
  assert.match(home, /data-home-preview="illustrative"/);
  assert.match(home, /Relative patterns, not lab values/);
  assert.match(home, /Not an app screenshot or a prediction/);
  assert.doesNotMatch(home, /aggregateRating|reviewCount|clinically proven|\b[0-9]+% capacity/i);
  assert.doesNotMatch(home, /use client|<iframe|<video|screenshots\//);
});

test("Existing navigation anchors, store attribution and subscription facts are preserved", () => {
  assert.match(home, /id="product"/);
  assert.match(home, /id="how-it-works"/);
  assert.equal((home.match(/<StoreButtons\b[^>]*\/>/g) ?? []).length, 2);
  assert.match(home, /<StoreButtons \/>/);
  assert.match(home, /<StoreButtons compact \/>/);
  assert.match(store, /placement = compact \? "home-end" : "home-hero"/);
  assert.match(store, /id = compact \? undefined : "download"/);
  assert.match(home, /FREE_FEATURES\.map/);
  assert.match(home, /PREMIUM_FEATURES\.map/);
  assert.ok(FREE_FEATURES.length > 0 && PREMIUM_FEATURES.length > 0);
  assert.match(home, /data-mm-placement="home-premium" data-mm-context="\/"/);
  assert.match(home, /data-mm-placement="home-end" data-mm-context="\/"/);
  assert.match(home, /Not medical, contraceptive or fertility guidance/);
});

test("Generated public SEO and GEO files agree with the updated homepage", async () => {
  assert.equal(PUBLIC_PAGES.length, 18);
  for (const file of ["public/llms.txt", "public/.well-known/llms.txt", "public/llms-full.txt"]) assert.ok(read(file).includes(HOME_METADATA.description), file);
  assert.match(read("public/sitemap.xml"), /<loc>https:\/\/moodmap-app\.com\/<\/loc>\s*<lastmod>2026-12-14<\/lastmod>/);
  assert.deepEqual(await syncPublicContent({ check: true }), []);
});
