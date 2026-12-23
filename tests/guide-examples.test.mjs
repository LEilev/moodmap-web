import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { COMMAND_DECK_LANES, PLAN_COMPARISON, PRODUCT } from "../src/lib/product.js";
import { dateNightMoves, dateNightReadings } from "../src/app/pro/dateNightExamples.js";
import { DAILY_EXAMPLES } from "../src/lib/notification-examples.mjs";
import { FREE_FEATURES, PREMIUM_FEATURES } from "../src/app/learn/period-tracking-for-men/guideData.js";

const read = file => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
const guide = slug => read(`app/learn/${slug}/page.js`);
const pms = read("components/PmsExamples.js");
const picker = read("app/learn/menstrual-cycle-phases-for-partners/WindowPicker.js");
const comparison = "app/learn/moodmap-vs-duosync";
const { days, curves } = JSON.parse(read(`${comparison}/examples.json`));
const { sources } = JSON.parse(read(`${comparison}/comparison.json`));
const scenes = JSON.parse(pms.match(/const examples\s*=\s*(\[[\s\S]*?\])\s*;/)[1]);
const control = JSON.parse(pms.match(/const longText\s*=\s*(\{[\s\S]*?\})\s*;/)[1]);

function checkText(value, field) {
  assert.equal(typeof value, "string", field);
  assert.ok(value.trim(), field);
  assert.doesNotMatch(value, /\{\{|\b(?:undefined|NaN)\b/, field);
}

test("The six PMS examples offer distinct situations, explanations and note drafts without collecting input", () => {
  assert.equal(scenes.length, 6);
  assert.equal(scenes[2].label, "Broken promise");
  assert.equal(control.label, "Long text");
  assert.equal(control.art, scenes[2].art);
  assert.match(guide("support-partner-during-pms"), /pick her up at six/);
  assert.doesNotMatch(guide("support-partner-during-pms"), /landlord|broken shower/i);
  for (const key of ["label", "art", "place", "headline", "advice", "reason", "note"]) {
    scenes.forEach((scene, i) => checkText(scene[key], `PMS example ${i + 1}, ${key}`));
    assert.equal(new Set(scenes.map(scene => scene[key])).size, scenes.length, key);
  }
  assert.doesNotMatch(pms, /["']use client["']|<(?:form|textarea)\b|<input(?! type="radio")|\bon(?:Click|Toggle|Input)=|\b(?:localStorage|sessionStorage|fetch|sendBeacon|dataLayer|gtag)\b/);
  const choice = read("components/PmsChoice.js");
  assert.match(choice, /<input type="radio" name="pms-situation"/);
  assert.doesNotMatch(choice, /\b(?:localStorage|sessionStorage|fetch|sendBeacon|dataLayer|gtag)\b/);
  for (const { art } of scenes) {
    const svg = readFileSync(new URL(`../public/pms/${art}.svg`, import.meta.url), "utf8");
    assert.match(svg, /^<svg .*viewBox="0 0 132 144"/);
    assert.match(svg, /data-part=/);
    assert.doesNotMatch(svg, /<(?:script|style|foreignObject|image|use|animate\w*|set)\b|\b(?:href|on\w+)\s*=|url\((?!#)/i);
  }
  assert.match(guide("support-partner-during-pms"), /<PmsExamples\b[^>]*id="pms-examples"/);
  for (const page of [read("app/page.js"), read("app/pro/page.js"), guide("period-tracking-for-men"), guide("menstrual-cycle-phases-for-partners")]) {
    assert.ok(page.includes("/learn/support-partner-during-pms#pms-examples"));
  }
});

test("The public plan and tracker guide distinguish free biology and PMS notes from premium follow-up", () => {
  const plan = name => PLAN_COMPARISON.find(row => row.name === name);
  assert.match(plan("Daily Brief").free, /short reading/i);
  assert.match(plan("Daily Brief").premium, /scene/i);
  assert.match(plan("Risk Assessment").free, /mistake/i);
  assert.match(plan("Risk Assessment").premium, /clues.*examples/i);
  assert.match(plan("PMS support").free, /six situations per day/i);
  assert.match(plan("PMS support").premium, /phone reminder/i);
  assert.match(plan("Hormones").free, /full.*explanation/i);
  assert.match(plan("Hormones").premium, /a closer look/i);
  assert.match(plan("Calendar notes").free, /(?:3|three) notes.*PMS.*in the app/i);
  assert.match(PRODUCT.freeSummary, /(?:phone|notification).*PMS notes.*Premium/i);
  assert.match(FREE_FEATURES.join(" "), /six situations per day/i);
  assert.doesNotMatch(FREE_FEATURES.join(" "), /a closer look|unlimited notes/i);
  assert.match(PREMIUM_FEATURES.join(" "), /selected Moves/i);
  assert.doesNotMatch(read("app/pro/page.js"), /one day\W+(?:8|eight) moves|premium adds (?:7|seven) more/i);
});

test("The hand-holding reference separates research about stress from the illustrative cycle day", () => {
  const article = guide("menstrual-cycle-phases-for-partners");
  assert.doesNotMatch(picker, /17201784/);
  const support = article.split('id="support"')[1].split("</GuideSection>")[0];
  assert.match(support, /17201784.*stress.*didn’t test whether the effect changes across the cycle/);
  assert.match(picker, /progesterone rises.*allopregnanolone/i);
  assert.match(picker, /Some women sleep less well as their period approaches/i);
});

test("The comparison uses the right notification and complete Free readings for each of the final three days", () => {
  assert.deepEqual(days.map(d => [d.day, d.windowDay, d.notificationKey]), [
    [26, 3, "chocolate"], [27, 4, "pms"], [28, 5, "periodEve"],
  ]);
  for (const example of days) {
    const { day, notificationKey, hormones, move, science, refs } = example;
    for (const field of ["title", "subtitle", "brief", "risk"]) checkText(example[field], `Day ${day} ${field}`);
    for (const field of ["hook", "body", "premiumAddition"]) checkText(DAILY_EXAMPLES[notificationKey][field], `Day ${day} ${field}`);
    assert.ok(COMMAND_DECK_LANES.some(lane => lane.name === move.lane));
    assert.ok(hormones.length && move.why.length && refs.length);
    for (const text of [...hormones, move.title, move.action, ...move.why]) checkText(text, `Day ${day}`);
    for (const ref of [...refs, science.ref]) assert.ok(sources[ref - 1]?.url, `Day ${day} source ${ref}`);
  }
  assert.match(days.at(-1).risk, /pain.*(?:medical|care)/i);
  assert.equal(Object.keys(curves).length, 5);
  for (const values of Object.values(curves)) {
    assert.equal(values.length, 28);
    assert.equal(Math.max(...values), 100);
    assert.ok(values.every(value => Number.isFinite(value) && value >= 0));
  }
});

// A website-only checkout needs no app files. Set MOODMAP_APP to the app
// checkout for a release check of the English excerpts used in these examples.
const appRoot = process.env.MOODMAP_APP;
test("Website excerpts agree with the English app for the 28/5/5 example", {
  skip: !appRoot && "Set MOODMAP_APP to compare with the app checkout",
}, () => {
  const source = file => JSON.parse(readFileSync(resolve(appRoot, "src", file), "utf8"));
  const bank = source("components/cycle/pmsActionCopy.json").en.situations;
  const art = source("components/cycle/pmsScenes.json");
  const sampledDays = new Set();
  for (const scene of [...scenes, control]) {
    const day = bank.findIndex(group => group.some(entry => entry.headline === scene.headline));
    assert.ok(day >= 0, scene.headline);
    sampledDays.add(day);
    const match = bank[day].find(entry => entry.headline === scene.headline);
    for (const key of Object.keys(match)) assert.equal(scene[key], match[key], `P${day + 1} ${key}`);
    assert.equal(scene.art, art[day].items[bank[day].indexOf(match)].art);
  }
  assert.ok(sampledDays.size > 1);

  const summary = source("locales/bold/en/daysummary.json");
  const row = (phase, relDay) => summary.find(entry => entry.phase === phase && entry.relDay === relDay);
  const windows = new Map([
    [1, row("Menstruation", 1)], [6, row("Follicular Phase", 1)], [14, row("Ovulation", 2)],
    [16, row("Peak Energy", 1)], [19, row("Luteal Phase", 1)], [27, row("PMS", 9)],
  ]);
  for (const [day, profile] of windows) {
    const block = picker.split(`day: ${day},`)[1]?.split("},")[0];
    // The guide adapts day 16’s ambiguous pronoun and replaces the
    // day 19 hand-holding example with phase-specific sleep advice.
    const excerpts = day === 19 ? [] : day === 16 ? ["title"] : ["title", "subtitle"];
    for (const key of excerpts) {
      assert.ok(block?.includes(`${key}: ${JSON.stringify(profile[key])}`), `Day ${day} ${key}`);
    }
  }

  // Free Risk on day 28 uses a protected opening rather than the shorter hook.
  const top = "components/main-screen/TopSection";
  const { profiles: readings, details } = source(`${top}/fjord54.json`).en;
  const p9 = readings["daily.pms.9"];
  const more = details["daily.pms.9"];
  const [risk, brief, hormones] = dateNightReadings;
  assert.equal(risk.excerpt + " " + risk.emphasis, more.risk[0].body);
  assert.equal(brief.free, p9.b);
  assert.ok(p9.B1.startsWith(brief.excerpt));
  assert.equal(brief.emphasis, more.brief);
  assert.equal(hormones.free, p9.h);
  assert.equal(hormones.excerpt, more.science);
  for (const [i, lane] of ["left", "mid", "right", "self"].entries()) {
    const card = source(`locales/bold/en/cards/${lane}/content/pms.json`)[`${lane}cards.pms.27.100`];
    const move = dateNightMoves[i];
    assert.equal(move.title, card.text);
    assert.equal(move.action, card.action);
    assert.equal(move.why.join("\n\n"), card.why);
  }
  const safety = source(`${top}/boundedPreviewSafety.json`);
  const hooks = source("locales/system/en/common.json").readPreview.daily.pms;
  const alerts = source("notifications/dci/daily.en.json");
  for (const day of days) {
    const n = day.day - 18; // Days 26, 27 and 28 correspond to PMS profiles 8, 9 and 10.
    const key = `daily.pms.${n}`;
    const profile = row("PMS", n);
    const reading = readings[key];
    const warning = safety.find(item => item.locale === "en" && item.section === "risk" && item.profile === `PMS:${n}`);
    const expected = {
      title: profile.title, subtitle: profile.subtitle,
      hormones: (reading.H || profile.hormones).trim().split(/\n\s*\n/),
      brief: reading.b, risk: warning?.prefix || hooks[n].risk,
    };
    for (const [field, value] of Object.entries(expected)) assert.deepEqual(day[field], value, `${key} ${field}`);
    for (const field of ["hook", "body", "premiumAddition"]) {
      assert.equal(DAILY_EXAMPLES[day.notificationKey][field], alerts[key][field], `${key} ${field}`);
    }
  }
});
