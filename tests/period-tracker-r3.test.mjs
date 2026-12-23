import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SLUG, TITLE, SEO_TITLE, DESCRIPTION, READING_TIME, FAQ, REFERENCES, FREE_FEATURES, PREMIUM_FEATURES } from "../src/app/learn/period-tracking-for-men/guideData.js";
import { CONTENT_UPDATES, PUBLIC_PAGES, PRODUCT } from "../src/lib/product.js";
import { syncPublicContent } from "../scripts/sync-public-content.mjs";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const directory = "src/app/learn/period-tracking-for-men";
const code = read(`${directory}/page.js`);
const example = read(`${directory}/CycleDayExample.js`);

test("Guide 2 R4 preserves the canonical URL and targets the actual product query", () => {
  assert.equal(SLUG, "/learn/period-tracking-for-men");
  assert.equal(TITLE, "Period Tracker for Men");
  assert.equal(SEO_TITLE, "Free Period Tracker for Men");
  assert.match(code, /MoodMap for boyfriends &amp; husbands/);
  assert.match(DESCRIPTION, /Track her cycle on your phone with one date she shares.*free Move every day.*doesn’t need the app/i);
  assert.match(code, /title: SEO_TITLE/);
  assert.match(code, /pageMetadata\(\{ title: .*description: DESCRIPTION, path: SLUG \}\)/);
  assert.match(code, /<GuideArticle path=\{SLUG\} title=\{TITLE\}/);
  assert.match(READING_TIME, /^\d+ min read$/);
  assert.equal(CONTENT_UPDATES[SLUG], "2026-12-23");
});

test("Search-intent sections and legacy deep links all have unique targets", () => {
  for (const heading of [
    "How can I track my girlfriend’s or wife’s period on my phone?",
    "How can I estimate her cycle phase?",
    "What should I look for in a period tracker for men?",
    "What’s free in MoodMap and what does Premium add?",
    "How can I help my boyfriend understand my cycle?",
  ]) assert.ok(code.includes(`title="${heading}"`), heading);
  const ids = [...code.matchAll(/\bid="([\w-]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, anchor] of code.matchAll(/href: "#([\w-]+)"/g)) assert.ok(ids.includes(anchor), anchor);
  for (const anchor of ["date-at-home", "why-track", "get-started", "daily-guidance", "calendar-guidance", "free-premium", "examples", "save-time", "comparison", "choose-tracker", "for-partners", "privacy", "model-fit", "questions", "scientific-references", "beyond-period-tracking"]) assert.ok(ids.includes(anchor), anchor);
  const sections = [...code.matchAll(/<(?:GuideOpening|GuideSection) id="([\w-]+)"/g)].map(match => match[1]);
  const contents = [...code.matchAll(/href: "#([\w-]+)"/g)].map(match => match[1]);
  assert.deepEqual(contents, sections);
  for (const [, href] of code.matchAll(/href[=:]\s*"(\/[^"]*)"/g)) {
    assert.ok(PUBLIC_PAGES.some(({ path }) => path === href.split("#")[0]), href);
  }
});

test("All seven research sources are distinct, cited and available as article metadata", () => {
  assert.deepEqual(REFERENCES.map(({ number }) => number), [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(new Set(REFERENCES.map(({ url }) => url)).size, 7);
  assert.match(REFERENCES[6].author, /Tucker/);
  assert.equal(REFERENCES[6].url, "https://pubmed.ncbi.nlm.nih.gov/39008822/");
  for (const { url } of REFERENCES) assert.match(url, /^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/$/);
  const used = [...code.matchAll(/<SourceNumbers numbers=\{\[([\d,\s]+)\]\}/g)].flatMap((match) => match[1].split(",").map(Number));
  used.push(...[...example.matchAll(/href="#ref-(\d+)"/g)].map(match => Number(match[1])));
  assert.deepEqual([...new Set(used)].sort((a,b) => a-b), REFERENCES.map(({ number }) => number));
  assert.match(code, /citation: REFERENCES\.map/);
  assert.match(code, /id=\{`ref-\$\{number\}`\}/);
  assert.doesNotMatch(code, /SourceTrustBlock|nhs\.uk|womenshealth\.gov/);
  assert.match(code, /612,613/);
  assert.match(code, /29\.3/);
  assert.match(code, /≈13%/);
});

test("Three static example days require neither personal data nor a client script", () => {
  assert.match(code, /<CycleDayExample\s*\/>/);
  assert.match(example, /<input type="radio" name="guide-example"/);
  assert.match(example, /aria-describedby=/);
  assert.match(example, /Premium tip/);
  assert.doesNotMatch(example, /["']use client["']|<form\b|<input(?!\s+type="radio")|<textarea\b|\bon(?:Change|Click|Input)=/);
  assert.doesNotMatch(example, /\b(?:fetch|localStorage|sessionStorage|XMLHttpRequest|gtag|dataLayer|sendBeacon|indexedDB|document\.cookie)\b/);
  assert.match(code, /id="examples"[\s\S]*?Day 27[\s\S]*?Day 8/i);
  assert.match(code, /Is the photo still up/);
  assert.match(code, /Remember for next PMS/);
  assert.match(code, /Remember for next time/);
  assert.match(example, /Daily · Free/);
  assert.ok(code.indexOf('id="examples"') < code.indexOf('id="free-premium"'));
  assert.match(code, /The model shows typical hormone patterns for a natural menstrual cycle/);
  assert.match(code, /can’t measure hormone levels, confirm ovulation or tell you how your partner feels/);
  assert.match(code, /Estimate her phase from the first day of her period/);
  assert.match(code, /What’s in a free daily notification/);
  assert.doesNotMatch(example, /<h2/);
  const opening = code.slice(code.indexOf("<GuideOpening "), code.indexOf("</GuideOpening>"));
  assert.doesNotMatch(opening, /Premium/);
  assert.match(opening, /Free Move · Bring the date home[\s\S]+?WHY[\s\S]+?guide-intro[\s\S]+?Free daily insight[\s\S]+?Day 8/);
  assert.ok(code.indexOf('id="daily-guidance"') < code.indexOf("<CycleDayExample"));
  assert.ok(code.indexOf("<CycleDayExample") < code.indexOf('placement="guide-inline"'));
});

test("FAQ content matches the JSON-LD input and covers the documented searches", () => {
  assert.equal(FAQ.length, 13);
  const daily = FAQ.find(({ q }) => q.includes("practical advice for free"));
  assert.match(daily.a, /one complete Move and its WHY every day.*free daily notification.*insight.*Premium adds a practical tip.*key days MoodMap selects/);
  assert.equal(new Set(FAQ.map(({ q }) => q)).size, FAQ.length);
  for (const item of FAQ) {
    assert.ok(item.a.length > 30);
    if (item.link) {
      assert.ok(item.a.includes(item.link.text));
      assert.ok(PUBLIC_PAGES.some(({ path }) => path === item.link.href));
    }
    for (const [, numbers] of item.a.matchAll(/\[([\d,\s]+)\]/g)) {
      for (const number of numbers.split(/,\s*/).map(Number)) assert.ok(REFERENCES.some((ref) => ref.number === number));
    }
  }
  assert.match(code, /faqJsonLd\(FAQ\)/);
  assert.match(code, /FAQ\.map\(\(item\)/);
  assert.match(code, /mobileApplicationJsonLd\(SLUG\)/);
  assert.ok(FAQ.some(({ q }) => q.includes("mood chart for men")));
  assert.ok(FAQ.some(({ q }) => q.includes("irregular cycles")));
  const freeAnswer = FAQ.find(({ q }) => q.includes("What do I get with MoodMap for free?"))?.a;
  assert.match(freeAnswer, /calendar.*five hormone curves.*full explanation.*Capacity.*Daily Brief.*Risk Assessment.*daily Move.*WHY/i);
  assert.match(freeAnswer, /daily notification.*three notes.*one-time reminder.*94 Science questions.*18 core answers/i);
  assert.match(freeAnswer, /PMS note counts toward your three notes.*return once in the app.*phone alert.*requires Premium/i);
  assert.match(PREMIUM_FEATURES.join(" "), /Every Move.*Cycle and Risk alerts/i);
  for (const target of ["best-period-tracking-apps-for-men", "moodmap-vs-duosync", "moodmap-vs-flo-for-partners", "track-period-without-sharing-an-app"]) {
    assert.ok(code.includes(`/learn/${target}`), target);
  }
  assert.ok(code.includes('id="update-a-date"'));
});

test("Three attributed store-link sections and confirmed subscription facts are preserved", () => {
  const ctas = [...code.matchAll(/<GuideStoreLinks\b[^>]*\/>/g)].map((match) => match[0]);
  assert.equal(ctas.length, 3);
  assert.ok(ctas[0].includes('placement="guide-intro"'));
  assert.ok(ctas[1].includes('placement="guide-inline"'));
  assert.ok(!ctas[2].includes("placement="));
  for (const cta of ctas) assert.ok(cta.includes("path={SLUG}"));
  assert.match(code, /items\(FREE_FEATURES\)\.map/);
  assert.match(code, /items\(PREMIUM_FEATURES\)\.map/);
  assert.match(code, /<details[\s\S]+?<PlanFeatures more \/>/);
  assert.match(code, /Saving from selected Moves in Today requires Premium and version 5\.2\.0 or later/);
  assert.match(code, /Your app store shows local prices and renewal terms before you subscribe/);
  for (const pattern of [/Hormones/i, /one complete Move/i, /daily notification/i]) assert.match(FREE_FEATURES.join(" "), pattern);
  for (const pattern of [/Brief and Risk/i, /PLAN, READ, BOND and SELF/, /past and upcoming days/, /Cycle and Risk alerts/]) assert.match(PREMIUM_FEATURES.join(" "), pattern);
  assert.match(PRODUCT.appStoreUrl, /id6746102626$/);
  assert.match(PRODUCT.playStoreUrl, /id=com\.eilev\.moodmapnextgen$/);
});

test("Public product mirrors and the guides index agree with the revised page", async () => {
  assert.equal(PUBLIC_PAGES.length, 22);
  assert.equal(PUBLIC_PAGES.find(({ path }) => path === SLUG).title, TITLE);
  assert.equal(CONTENT_UPDATES["/learn/menstrual-cycle-phases-for-partners"], "2026-12-23");
  assert.match(read("src/app/learn/page.js"), /title: TRACKER_GUIDE_TITLE/);
  assert.match(read("src/app/learn/page.js"), /minutes: TRACKER_GUIDE_READING_TIME/);
  for (const file of ["public/llms.txt", "public/llms-full.txt", "public/.well-known/llms.txt"]) {
    assert.ok(read(file).includes(`[${TITLE}](${PRODUCT.siteUrl}${SLUG})`));
  }
  assert.deepEqual(await syncPublicContent({ check: true }), []);
});
