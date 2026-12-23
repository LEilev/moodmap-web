import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HOME_METADATA, PRODUCT, PUBLIC_PAGES, CONTENT_UPDATES } from "../src/lib/product.js";
import { syncPublicContent } from "../scripts/sync-public-content.mjs";

// Keep the existing filename so homepage releases replace the earlier acceptance tests.
const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const home = read("src/app/page.js");

test("Homepage discovery metadata preserves the official app identity and store destinations", () => {
  assert.equal(HOME_METADATA.title, PRODUCT.name);
  assert.match(HOME_METADATA.description, /period tracker for men/i);
  assert.match(HOME_METADATA.description, /free period tracker for men.*estimated cycle day.*hormone chart.*daily guidance/i);
  assert.ok(HOME_METADATA.description.length <= 160);
  assert.equal(PRODUCT.name, "MoodMap Period Tracker for Men");
  assert.equal(PRODUCT.brand, "MoodMap");
  assert.equal(PRODUCT.appStoreUrl, "https://apps.apple.com/app/id6746102626");
  assert.equal(PRODUCT.playStoreUrl, "https://play.google.com/store/apps/details?id=com.eilev.moodmapnextgen");
  assert.equal(new URL(PRODUCT.playStoreUrl).searchParams.get("id"), PRODUCT.androidPackage);
  assert.equal(PUBLIC_PAGES.find(({ path }) => path === "/").description, HOME_METADATA.description);
});

test("The well-known text is an exact mirror of the canonical product overview", () => {
  assert.equal(read("public/.well-known/llms.txt"), read("public/llms.txt"));
  const rules = JSON.parse(read("vercel.json")).headers;
  const mirror = rules.find(rule => rule.source === "/.well-known/llms.txt");
  assert.equal(mirror.headers.find(header => header.key === "Link").value,
    `<${PRODUCT.siteUrl}/llms.txt>; rel="canonical"`);
});

test("Homepage keeps a small content budget and one interactive example cycle", () => {
  const sectionCount = (home.match(/<section\b/g) ?? []).length;
  assert.ok(sectionCount >= 1 && sectionCount <= 6, "Found " + sectionCount + " main sections");
  assert.equal((home.match(/<h1\b/g) ?? []).length, 1);
  assert.equal((home.match(/<figure\b/g) ?? []).length, 1);
  assert.equal((home.match(/data-home-preview="illustrative"/g) ?? []).length, 1);
  assert.match(home, /Example guidance for a 28-day cycle/);
  assert.match(home, /name="cycle-example"/);
  assert.equal((home.match(/phase: "/g) ?? []).length, 4);
  assert.match(home, /Period tracker for men/);
  const hero = home.match(/<section\b[^>]*aria-labelledby="home-heading"[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.match(hero.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "), /Her cycle\. Your next move\./);
  assert.match(hero, /Understand how hormones can affect her mood, energy and desire\./);
  assert.match(hero, /Free cycle tracking and daily hormone insights\./);
  assert.match(hero, /Get one Move a day and see why it helps\./);
  assert.match(hero, /She doesn’t need the app\./);
  assert.doesNotMatch(hero, /Premium/);
  assert.match(home, /day: 1,.*She’s laughing again\. The cramps may still be there\. “How’s the pain\?”/);
  assert.doesNotMatch(home, /FAQPage|<iframe\b|<video\b|use client/);
});

test("Homepage's long-form links resolve to published pages and real section anchors", () => {
  const destinations = [...home.matchAll(/href="(\/[^"]*)"/g)].map((match) => match[1]);
  assert.ok(destinations.length > 0);
  for (const href of destinations) {
    const url = new URL(href, PRODUCT.siteUrl);
    assert.ok(PUBLIC_PAGES.some(({ path }) => path === url.pathname), "Unlisted page " + href);
    const destination = read("src/app" + url.pathname + "/page.js");
    if (url.hash) {
      const anchor = decodeURIComponent(url.hash.slice(1));
      assert.ok(destination.includes('id="' + anchor + '"'), "Missing destination anchor " + href);
    }
  }
  assert.ok(destinations.includes("/pro#moves"));
  for (const path of ["/learn/period-tracking-for-men", "/learn/menstrual-cycle-phases-for-partners", "/intelligence", "/pro"]) {
    assert.ok(destinations.some((href) => new URL(href, PRODUCT.siteUrl).pathname === path), path);
  }
});

test("Homepage shows the free daily explanation and notification choices outside the FAQ", () => {
  const setup = home.match(/<section id="how-it-works"[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.match(setup, /Ask if she’d like you to track her cycle.*If she does.*first day of her last period/i);
  const trust = home.split('question="Does she need an account?"')[1].split("</Answer>")[0];
  assert.match(trust, /Neither of you needs an account.*keep her own tracker/);
  assert.match(trust, /Ask her if she’d like you to follow her cycle.*a date she shares.*let her tell you how she feels/);
  assert.match(setup, /usual cycle length if you know it/i);
  assert.match(setup, /the calendar adjusts automatically/i);
  assert.match(setup, /full hormone breakdown for free, every day/i);
  assert.match(setup, /Choose when you want to be notified/);
  assert.match(setup, /daily insight or let MoodMap pick the days that matter most/);
  assert.match(setup, /practical advice and the reason behind it/);
  assert.match(setup, /Under a minute to set up\. She doesn’t need the app\./);
});

test("Homepage shows Free benefits and leads from the downloads to a date night example", () => {
  const product = home.slice(home.indexOf('<section id="product"'), home.indexOf('<Answer question='));
  const benefits = home.split("const FREE_BENEFITS = [")[1].split("];")[0];
  assert.equal((benefits.match(/Icon:/g) ?? []).length, 6);
  for (const phrase of ["estimated period, PMS and ovulation", "five hormone curves", "today’s full explanation",
    "one practical Move every day", "at a time you choose", "six real-life situations for each day",
    "Search 94 questions and read 18 core answers"]) {
    assert.ok(benefits.includes(phrase), phrase);
  }
  assert.match(product, /FREE_BENEFITS\.map[^]*Free for as long as you like\.<\/strong> No account required\.[^]*<StoreButtons compact \/>[^]*MoodMap Premium[^]*Date night [^]*tomorrow\?/);
  assert.match(product, /data-mm-exposure="home-free-premium"[^]*A quiet table for two or dinner with friends\? Read tomorrow’s guidance before you book\./);
  assert.match(product, /href="\/pro#date-night" data-mm-placement="home-free-premium" data-mm-context="\/"[^]*See a date night example/);
});

test("Homepage connects cycle estimates to everyday action and explains optional Premium", () => {
  assert.match(home, /estimated cycle day and phase/i);
  assert.match(home, /estimated cycle day and how hormone changes might affect her/i);
  assert.match(home, /id="final-download"[^]*?\/learn\/support-partner-during-pms#pms-examples[^]*?<\/Link>\s*<\/div>/);
  assert.match(home, /mood, energy and desire/i);
  assert.match(home, /Day One\. Better Mood\. Worse Pain\?/);
  assert.match(home, /day she expects the next one/);
  assert.match(home, /href="\/intelligence#model-fit"/);
  const free = home.split('id="premium"')[1].split("</Answer>")[0];
  for (const feature of ["full hormone explanation", "Move and its WHY", "Daily Brief", "Risk Assessment",
    "fertile window", "three notes", "one-time reminder", "five hormones", "94 questions", "18 core answers", "daily notifications", "days MoodMap selects"]) {
    assert.ok(free.includes(feature), feature);
  }
  assert.match(free, /short Daily Brief.*one thing to watch for in the Risk Assessment/);
  assert.match(free, /six situations.*per PMS day/);
  assert.doesNotMatch(free, /previews|Premium adds/);
  const upgrade = home.split('id="upgrade"')[1].split("</Answer>")[0];
  assert.match(upgrade, /Read ahead.*full Daily Brief and Risk Assessment.*every Move.*past days/);
  assert.match(upgrade, /Premium adds.*“A closer look”.*94 Science answers.*optional Cycle and Risk alerts/);
  assert.match(upgrade, /href="\/pro#compare" data-mm-placement="home-premium" data-mm-context="\/"/);
  assert.match(read("src/app/pro/page.js"), /local prices.*renewal terms before you subscribe/);
  assert.doesNotMatch(home, /aggregateRating|reviewCount|clinically proven|AI-powered|free trial|[$€£]\s*\d|\b\d+%\s*capacity/i);
});

test("Public text mirrors and sitemap stay synchronized with the simplified homepage", async () => {
  for (const file of ["public/llms.txt", "public/.well-known/llms.txt", "public/llms-full.txt"]) {
    const text = read(file);
    assert.equal(text.split("\n")[0], "# " + PRODUCT.name + (file.endsWith("llms-full.txt") ? " — public product context" : ""), file);
    for (const expected of [
      HOME_METADATA.description, PRODUCT.summary, "Official product: " + PRODUCT.name,
      "Short name: " + PRODUCT.brand, PRODUCT.appStoreUrl, PRODUCT.playStoreUrl, "/pro#compare",
      ...PUBLIC_PAGES.map(({ path, title }) => `[${title}](${PRODUCT.siteUrl}${path})`),
    ]) assert.ok(text.includes(expected), file + " is missing " + expected);
  }
  const homepageEntry = read("public/sitemap.xml").match(/<url>\s*<loc>https:\/\/moodmap-app\.com\/<\/loc>([\s\S]*?)<\/url>/);
  assert.ok(homepageEntry, "Homepage must remain in the sitemap");
  assert.ok(homepageEntry[1].includes("<lastmod>" + CONTENT_UPDATES["/"] + "</lastmod>"));
  assert.deepEqual(await syncPublicContent({ check: true }), []);
});
