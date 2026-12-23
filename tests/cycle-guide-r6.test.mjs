import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SLUG, TITLE, SEO_TITLE, DESCRIPTION, REFERENCES, FAQ, READING_TIME } from "../src/app/learn/menstrual-cycle-phases-for-partners/guideData.js";
import { FIGURES, COCKTAIL_DATA } from "../src/app/learn/menstrual-cycle-phases-for-partners/figureData.js";
import { CONTENT_UPDATES, PUBLIC_PAGES } from "../src/lib/product.js";
import { syncPublicContent } from "../scripts/sync-public-content.mjs";

const route = new URL("../src/app/learn/menstrual-cycle-phases-for-partners/page.js", import.meta.url);
const code = readFileSync(route, "utf8");
const finder = readFileSync(new URL("./PhaseFinder.js", route), "utf8");

test("R6 preserves the indexed route, original headline and public update registry", () => {
  assert.equal(SLUG, "/learn/menstrual-cycle-phases-for-partners");
  assert.equal(TITLE, "Menstrual cycle phases for partners");
  assert.match(code, /pageMetadata\(\{ title: .*description: DESCRIPTION, path: SLUG \}\)/);
  assert.equal(SEO_TITLE, "Menstrual Cycle Phases for Partners | Find Her Phase");
  assert.match(DESCRIPTION, /Estimate her cycle day and phase/);
  assert.match(code, /title: \{ absolute: SEO_TITLE \}/);
  assert.equal(CONTENT_UPDATES[SLUG], "2026-12-23");
  assert.match(PUBLIC_PAGES.find(({ path }) => path === SLUG).description, /six MoodMap windows.*28-day example.*31 scientific references/);
  assert.match(READING_TIME, /^\d+ min read$/);
  for (const anchor of ["phase-overview", "everyday-examples", "cycle-variation", "support", "questions"]) {
    assert.ok(code.includes(`id="${anchor}"`), `Missing legacy anchor: ${anchor}`);
  }
});

test("R6.2 contains 31 unique research references and valid citation ranges", () => {
  assert.deepEqual(REFERENCES.map(({ number }) => number), Array.from({ length: 31 }, (_, i) => i + 1));
  assert.equal(new Set(REFERENCES.map(({ url }) => url)).size, 31);
  for (const { url, title } of REFERENCES) {
    assert.equal(new URL(url).protocol, "https:");
    assert.ok(title.length > 0);
    assert.match(new URL(url).hostname, /^(www|pubmed|pmc)\.ncbi\.nlm\.nih\.gov$/);
  }
  const citeRanges = [...code.matchAll(/<SourceNumbers value=(?:\{"([\d,–\s-]+)"\}|"([\d,–\s-]+)")/g)].map((m) => m[1] || m[2]);
  for (const { a } of FAQ) citeRanges.push(...[...a.matchAll(/\[([\d,–\s-]+)\]/g)].map((m) => m[1]));
  assert.ok(citeRanges.length > 20);
  for (const range of citeRanges) {
    for (const part of range.split(/,\s*/)) {
      const [first, last = first] = part.split(/[–-]/).map(Number);
      assert.ok(first >= 1 && last <= REFERENCES.length && first <= last, `Invalid reference: ${range}`);
    }
  }
  assert.doesNotMatch(code, /clevelandclinic\.org|nhs\.uk|acog\.org|SourceTrustBlock/);
  assert.match(code, /faqJsonLd\(FAQ\)/);
  assert.match(code, /citation: REFERENCES\.map/);
});

test("All six reviewed figure assets and the seven study bins are present", () => {
  assert.deepEqual(Object.keys(FIGURES), ["rhythm", "cocktail", "context", "feedback", "closeness", "windows"]);
  for (const [name, { width, height, caption, alt }] of Object.entries(FIGURES)) {
    const svg = readFileSync(new URL(`../public/illustrations/cycle-phases/${name}.svg`, import.meta.url), "utf8");
    assert.ok(svg.includes(`viewBox="0 0 ${width} ${height}"`));
    assert.ok(caption && alt);
    assert.equal(code.split(`<CycleFigure name="${name}" />`).length - 1, 1);
    assert.doesNotMatch(svg, /<script\b|<foreignObject\b|\bonload\s*=/i);
  }
  assert.equal(COCKTAIL_DATA.length, 7);
  assert.deepEqual(COCKTAIL_DATA.map(({ values }) => values.map((v) => Number(v.split(" ")[0]))), [
    [125, 0.38, 6.41], [172, 0.21, 7.36], [464, 0.188, 8.52], [817, 1.59, 24],
    [390, 22.6, 9.66], [505, 39.2, 5.36], [396, 18.2, 5],
  ]);
  for (const { ranges } of COCKTAIL_DATA) assert.equal(ranges.length, 3);
});

test("Generated public files are synchronized with the product registry", async () => {
  assert.deepEqual(await syncPublicContent({ check: true }), []);
});

test("R6.1 retains sources and adds phase navigation, a cited FAQ and early product discovery", () => {
  const figures = readFileSync(new URL("../src/app/learn/menstrual-cycle-phases-for-partners/CycleFigure.js", import.meta.url), "utf8");
  assert.ok(code.indexOf('<CycleFigure name="windows" />') < code.indexOf('id="window-menstruation"'));
  for (const id of ["menstruation", "follicular", "ovulation", "post-ovulation", "luteal", "pms"]) {
    assert.ok(code.includes(`id="window-${id}"`));
    assert.ok(figures.includes(`id: "${id}"`));
  }
  assert.match(figures, /href=\{`#window-\$\{id\}`\}/);
  assert.match(code, /referenceNumber/);
  assert.match(finder, /placement="guide-window-overview"/);
  assert.equal(FAQ[0].q, "What are the two main phases of the menstrual cycle?");
  assert.equal(new Set(FAQ.map(({ q }) => q)).size, FAQ.length);
  assert.equal(FAQ.length, 14);
  for (const { sources } of Object.values(FIGURES)) {
    if (!sources) continue;
    for (const range of sources.split(/,\s*/)) {
      const [first, last = first] = range.split(/[–-]/).map(Number);
      assert.ok(first >= 1 && last <= REFERENCES.length && first <= last);
    }
  }
  const og = readFileSync(new URL("../public/og/share/menstrual-cycle-phases-for-partners.jpg", import.meta.url));
  assert.equal(og.readUInt16BE(0), 0xffd8);
  assert.match(code, /articleJsonLd\(\{ path: SLUG/);
});

// R6.2: independent citations immediately follow each hormone example.
test("The hormonal cocktail cites cortisol, melatonin and ghrelin separately", () => {
  assert.match(code, /<strong>Cortisol<\/strong>[^<]*<SourceNumbers value=\{"4, 28"\} \/><br \/>/);
  assert.match(code, /<strong>Melatonin<\/strong>[^<]*<SourceNumbers value=\{"5"\} \/><br \/>/);
  assert.match(code, /<strong>Ghrelin<\/strong>[^<]*<SourceNumbers value=\{"6"\} \/>/);
  assert.doesNotMatch(code, /value=\{"4–6, 28"\}/);
  assert.equal(REFERENCES[28].number, 29);
  assert.match(REFERENCES[28].url, /23624686/);
  assert.match(REFERENCES[29].url, /39917827/);
  assert.match(REFERENCES[30].url, /37538019/);
});


test("Guide 1 puts practical windows before deep science and retains all three store-link placements", () => {
  assert.ok(code.indexOf('id="everyday-examples"') < code.indexOf('id="hormonal-cocktail"'));
  assert.match(code, /<WindowPicker \/>/);
  assert.match(finder, /What phase is my partner in today/);
  assert.match(code, /<PhaseFinder \/>/);
  assert.ok(code.indexOf("<PhaseFinder") < code.indexOf("<WindowPicker"));
  assert.ok(code.indexOf('id="cycle-variation"') < code.indexOf('id="everyday-examples"'));
  assert.ok(code.indexOf('id="support"') < code.indexOf('id="biological-rhythm"'));
  assert.match(code, /period-tracking-for-men#get-started/);
  assert.match(code, /pro#compare/);
  const ctas = [...(finder + code).matchAll(/<GuideStoreLinks\b[^>]*\/>/g)].map(match => match[0]);
  assert.equal(ctas.length, 3);
  assert.ok(ctas[0].includes('placement="guide-window-overview"'));
  assert.ok(ctas[1].includes('placement="guide-inline"'));
  assert.ok(!ctas[2].includes('placement='));
  for (const cta of ctas) assert.ok(cta.includes("path={SLUG}"));
  assert.match(ctas[0], /one free Move a day/i);
  assert.match(ctas[1], /One free Move today/);
  assert.match(ctas[2], /Free to use. Optional Premium subscription/);
});
