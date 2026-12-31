import { test } from "node:test";
import assert from "node:assert/strict";
import { run } from "../scripts/report-app-usage.mjs";
import { monthlyColumns } from "../scripts/usage-dashboard.mjs";

const token = "r".repeat(36);
const row = (event, n, detail="none", fields={}) => ({
  date: "2026-12-03", platform: "android", version: "5.2.1", build: "169",
  source: "none", plan: "none", age: "unknown", event: "mm_"+event, n, detail, ...fields,
});
const read = (args, rows, now="2027-01-15") => run(args,{MM_METRICS_REPORT_TOKEN:token},
  async () => Response.json({v:1,rows}),Date.parse(now));
const show = rows => read(["--dashboard"],rows);
const csv = async rows => (await read(["--monthly"],rows)).split("\n").slice(1).map(line=>{
  const fields = line.split(";");
  assert.equal(fields.length, monthlyColumns.length);
  return Object.fromEntries(monthlyColumns.map((key,i)=>[key,fields[i]]));
});

test("locale tags pass in their own dimensions only, preserving all four supported subtags", async () => {
  for (const code of ["es-419","pt-BR","zh-Hans","zh-Hant"]) {
    const out = await read(["--days","60"],[
      row("language_step",7,"ready",{source:code}),row("entry_lang",2,code,{source:"wk4"}),
      row("entry_lang_d7",1,code,{source:"wk4"}),
    ]);
    assert.ok(out.includes(code+"  0 / 0 / 0 / 7"));
    await assert.rejects(show([row("why_duration",1,code)]));
    await assert.rejects(show([row("move_action",1,"why",{source:code})]));
  }
  await assert.rejects(show([row("language_step",3,"ready",{source:"zh-other"})]));
});

test("HTML is self-contained, split by platform/build, with independent denominators",async()=>{
  const html = await show([
    row("paywall_offerings_failed",7),row("paywall_exit_stage",3,"no_price"),row("paywall_exit_stage",1,"seen_no_tap"),
    row("paywall_price_result",1,"direct"),row("paywall_price_result",2,"auto_recovered"),row("paywall_price_result",1,"closed_loading"),
    row("qualified_offer",20,"free"),row("qualified_tap",8,"free"),row("qualified_paid",1,"free"),row("purchase_succeeded",30),
    row("move_window",40),row("move_reach",16,"any_move"),row("move_reach",18,"why"),row("move_action",7,"why"),
    row("qualified_offer",8,"why",{platform:"ios",build:"1.0.330"}),row("paywall_offerings_failed",91,"none",{build:"168"}),
  ]);
  assert.match(html,/^<!doctype html>/);
  assert.match(html,/default-src 'none'/);
  assert.doesNotMatch(html,/<script|https?:|NaN|Infinity|Bearer|MM_METRICS_REPORT_TOKEN/);
  assert.ok(!html.includes(token));
  const android = html.split('<article id="b0">')[1].split("</article>")[0];
  assert.match(android,/7 mislykkede/);
  assert.match(android,/3 \/ 4 · få tall/);
  assert.match(android,/2 \/ 4 · få tall/);
  assert.match(android,/8 \/ 20 · 40 %/);
  assert.match(android,/1 \/ 8 · få tall/);
  assert.match(android,/7 \/ 18 · få tall/);
  assert.match(android,/16 \/ 40 · 40 %/);
  assert.doesNotMatch(android,/91 mislykkede|1\.0\.330|30 \/ 8/);
  assert.match(html,/91 mislykkede/);
  assert.match(html,/1\.0\.330/);
});

test("voluntary responses, variants and channels are distinct and contain no raw records",async()=>{
  const rows=[
    row("paywall_feedback",32,"feedback_shown"),row("paywall_feedback",5,"feedback_skipped"),
    row("paywall_feedback",7,"feedback_partner"),row("paywall_feedback",9,"feedback_price"),
    row("channel_step",7,"opened",{source:"channel_tiktok"}),row("moves_variant",5,"exposed",{source:"moves_a"}),
    row("moves_variant",4,"why",{source:"moves_b"}),
  ];
  const html=await show(rows);
  assert.match(html,/Vist 32 · Besvart 16 · Hoppet over 5.*16 \/ 32 · 50 %/);
  assert.match(html,/snakke med partneren først.*7 \/ 16 · få tall/);
  assert.match(html,/TikTok.*Åpning">7/);
  assert.match(html,/>A<.*Eksponering">5/);
  assert.match(html,/>B<.*WHY">4/);
  assert.doesNotMatch(html,/feedback_partner|mm_channel_step/);
  assert.match(await read(["--days","60"],rows), /Må snakke med partneren først 7/);
  assert.match(await show([row("paywall_feedback",3,"feedback_price")]),/Ufullstendig datagrunnlag/);
});

test("no ratios for an empty selection, inverted funnel or conflicting modes",async()=>{
  assert.match(await show([]),/Ingen registrerte treff/);
  assert.match(await show([row("qualified_paid",7,"free")]),/Ufullstendig kjøpsforløp/);
  for (const args of [["--dashboard","--monthly"],["--dashboard","--event","mm_entry"],["--monthly","--all"]]) {
    await assert.rejects(read(args,[]));
  }
  await assert.rejects(show([row("entry",1,'<script>')]));
});

test("closed UTC months keep separate builds and consent counts, no raw data or unobserved zeros",async()=>{
  const rows = [
    row("qualified_offer",9,"why"),row("qualified_tap",4,"why"),row("move_window",12),
    row("paywall_exit_stage",3,"no_price",{build:"170"}),row("paywall_feedback",1,"feedback_shown"),
    row("paywall_feedback",1,"feedback_partner"),row("paywall_offerings_failed",8,"none",{date:"2027-01-01"}),
    row("move_window",7,"none",{date:"2026-10-25"}),row("paywall_price_result",2,"late_recovered"),
  ];
  const out = await csv(rows);
  assert.equal(out.length,2);
  const a = out.find(r=>r.build==="169"), b = out.find(r=>r.build==="170");
  assert.equal(a.month,"2026-12");
  assert.equal(a.fetch_failed,"");
  assert.equal(a.move_windows,"12");
  assert.equal(a.qualified_paid,"0");
  assert.equal(a.answered,"1");
  assert.equal(a.recovered,"2");
  assert.equal(b.qualified_paid,"");
  assert.equal(b.exit_no_price,"3");
  assert.doesNotMatch(await read(["--monthly"],rows),/feedback_partner|2026-12-03|2027-01|2026-10|mm_|unknown/);
});

test("weekly and monthly retention observe full windows, combine builds and never fill immature D30",async()=>{
  const source="wk"+Math.floor(Date.parse("2026-12-03")/604800000)%16;
  const rows=[row("entry",30,"all",{source}),row("entry_d7",9,"all",{source,date:"2026-12-10",build:"170"})];
  const html=await show(rows);
  assert.match(html,/D7">9 \/ 30 · 30 %/);
  assert.match(await read(["--dashboard","--build","169"],rows),/Utelat byggfilteret/);
  const [r] = await csv(rows);
  assert.equal(r.version,"all");
  assert.equal(r.build,"all");
  assert.equal(r.d7_base,""); // the final week starting December 31 is still incomplete
  assert.equal(r.d1_base,"30");
  assert.equal(r.d1_returned,"0");
  assert.equal(r.d30_returned,"");
  const mature = (await read(["--monthly"],rows,"2027-02-15")).split("\n")[1].split(";");
  assert.equal(mature[monthlyColumns.indexOf("d7_returned")],"9");
  assert.equal(mature[monthlyColumns.indexOf("d30_base")],"30");
});

test("Failures separate SDK timeouts, offline, endpoint and unclassified legacy reads",async()=>{
  const html=await show(["rc_32","rc_33","rc_35","offer_timeout","offerings_unavailable"].map(code=>row("paywall_offerings_failed",1,code)));
  for(const text of ["Tidsgrense i butikken","Frakoblet","Blokkert tjeneste","Tidsgrense i appen","Annet eller ukjent","5 mislykkede"]) assert.ok(html.includes(text),text);
});
