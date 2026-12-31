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

test("manual review links have a separate section without claiming a native prompt, update or rating", async()=>{
  const manual = [row("rating",8,"settings"), row("rating",7,"settings_open"), row("rating",1,"settings_failed")];
  const html=await show(manual);
  assert.match(html,/Vurder MoodMap i Innstillinger/);
  assert.match(html,/trykk 8 · godtatt av systemet 7 · feil 1/);
  assert.match(html,/Test vurderingslenken i Innstillinger/);
  assert.match(html,/bekrefter verken at butikksiden ble vist eller at en vurdering ble sendt/);
  assert.doesNotMatch(html,/Ber appen om vurdering|Når oppdateringen fram|Vurderingsforespørsel|mm_rating|settings_open/);
  const opened=await show(manual.slice(0,2));
  assert.doesNotMatch(opened,/Test vurderingslenken/);
  assert.doesNotMatch(await show([row("rating",3,"requested")]),/Vurder MoodMap i Innstillinger/);
});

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

const unique = (metric, n, period = "day", tier = "free", fields = {}) =>
  row("unique_" + metric, n, "tier_" + tier, { source: "r5_" + period, ...fields });
const cohort = (n, ...args) => [unique("active", n, ...args), unique("new", n, ...args)];

test("R5 days, Monday weeks and calendar months use direct counts with frozen access across versions", async () => {
  const html = await show([
    ...cohort(31), ...cohort(8, "day", "premium"), ...cohort(2, "day", "unknown"),
    ...cohort(3, "day", "trial"), ...cohort(88, "day", "test"),
    ...cohort(29, "day", "free", { date: "2026-12-04" }),
    ...cohort(5, "week", "free", { date: "2026-12-06" }), // Sunday
    ...cohort(4, "week", "free", { date: "2026-12-07" }), // Monday
    ...cohort(18, "month"), unique("active", 2, "month", "free", {date:"2026-12-31", build:"170"}),
    unique("installed", 13, "month"), unique("install_unknown", 4, "month"),
    unique("returning", 2, "month", "free", {date:"2026-12-31", build:"170"}),
    unique("upgraded", 2, "month", "free", {date:"2026-12-31", build:"170"}),
    unique("why", 11, "month", "free", {date:"2026-12-31", build:"170"}),
    ...cohort(7, "month", "premium", { platform:"ios" }),
    unique("why", 2, "month", "premium", { platform:"ios" }),
    row("why_visible", 950),
  ]);
  const section = html.split('<article id="aktive">')[1].split("</article>")[0];
  assert.match(section, /2026-12-03 · Avsluttet<span>44 aktive/);
  assert.match(section, /2026-12-04 · Avsluttet<span>29 aktive/);
  assert.match(section, /2026-11-30 – 2026-12-06 · Avsluttet<span>5 aktive/);
  assert.match(section, /2026-12-07 – 2026-12-13 · Avsluttet<span>4 aktive/);
  assert.match(section, /2026-12-01 – 2026-12-31 · Avsluttet<span>20 aktive/);
  assert.match(section, /11 \/ 20 · 55 %/);
  assert.match(section, /Nye i R5">18<.*Tilbake">2<.*Installert i perioden">13<.*Ukjent installasjonsdato">4</);
  assert.match(section, /2 \/ 20 · 10 %/);
  assert.match(section, /2 \/ 7 · få tall/);
  for (const label of ["Gratis", "Premium", "Prøveperiode", "Ukjent", "Test"]) assert.ok(section.includes(label));
  assert.doesNotMatch(section,/950|mm_unique|tier_|<script|NaN|Infinity/);
});

test("R5 excludes cut-off periods and build-filtered ratios, and distinguishes delayed activity", async () => {
  const rows = [
    ...cohort(42,"month","free",{date:"2026-12-31"}),
    ...cohort(12,"week","free",{date:"2027-01-01"}),
    ...cohort(7,"day","premium",{date:"2027-01-01"}),
  ];
  const current = await read(["--dashboard"], rows, "2027-01-01");
  assert.match(current,/2026-12-01 – 2026-12-31 · Venter på ettersending/);
  assert.match(current,/2026-12-28 – 2027-01-01 · Pågår/);
  assert.match(current,/2027-01-01 · Pågår/);
  const clipped = await read(["--dashboard","--days","3"], rows, "2027-01-01");
  assert.doesNotMatch(clipped,/>42 aktive|>12 aktive/);
  assert.match(clipped, /7 aktive/);
  const end = await read(["--dashboard","--end","2027-01-01"], rows);
  assert.doesNotMatch(end,/>12 aktive/);
  assert.match(end,/42 aktive/);
  const filtered = await read(["--dashboard","--build","169"],rows);
  assert.match(filtered,/Utelat byggfilteret/);
  assert.doesNotMatch(filtered,/42 aktive/);
  assert.match(await show([unique("active", 12), unique("why", 20)]), /Ufullstendig datagrunnlag/);
  const lateTest = await show([...cohort(12), unique("why", 2, "day", "test")]);
  assert.match(lateTest, /12 aktive/);
  assert.match(lateTest, /Test">Ufullstendig/);
});

test("R5 MAU archive keeps only settled and coherent monthly groups, together with R3 retention", async () => {
  const source="wk"+Math.floor(Date.parse("2026-12-03")/604800000)%16;
  const rows = [
    row("entry", 11, "all", {source}), ...cohort(24, "month"),
    unique("active", 3, "month", "free", {build:"170"}),
    unique("returning",3,"month","free",{build:"170"}),
    unique("installed",8,"month"), unique("install_unknown",2,"month"),
    ...cohort(6,"month","test"), unique("why",4,"month"),
    unique("upgraded",1,"month"), ...cohort(19,"day"), ...cohort(20,"week"),
    ...cohort(2,"month","trial"), unique("science",3,"month","trial"),
  ];
  const out = await csv(rows);
  assert.equal(out.length, 1);
  assert.equal(out[0].build, "all");
  assert.equal(out[0].d1_base, "11");
  assert.equal(out[0].MAU_FREE_ACTIVE, "27");
  assert.equal(out[0].MAU_FREE_NEW, "24");
  assert.equal(out[0].MAU_FREE_RETURNING, "3");
  assert.equal(out[0].MAU_FREE_INSTALLED, "8");
  assert.equal(out[0].MAU_FREE_INSTALL_UNKNOWN, "2");
  assert.equal(out[0].MAU_FREE_WHY, "4");
  assert.equal(out[0].MAU_FREE_UPGRADED, "1");
  assert.equal(out[0].MAU_FREE_CALENDAR, "0");
  assert.equal(out[0].MAU_TEST_ACTIVE, "6");
  assert.equal(out[0].MAU_TRIAL_ACTIVE, "");
  assert.equal(out[0].MAU_PREMIUM_ACTIVE, "");
  const only = cohort(9, "month");
  for (const now of ["2026-12-31","2027-01-01"]) {
    assert.equal((await read(["--monthly"],only,now)).split("\n").length,1);
  }
  assert.equal((await read(["--monthly"],only,"2027-01-02")).split("\n").length,2);
  assert.equal((await read(["--monthly","--build","169"],only)).split("\n").length,1);
});

test("release decisions separate checks, disjoint impressions, actions, newer builds and rating consent", async () => {
  const ios = { platform:"ios", version:"5.2.2", build:"1.0.331" };
  const signals = [
    row("update_check",13,"upd_play_available"),row("update_check",39,"upd_play_current"),
    row("update_check",5,"upd_cache_veto"),row("update_notice",17,"upd_queued"),
    row("update_notice",8,"upd_shown"),row("update_notice",3,"upd_reminder"),
    row("update_notice",7,"upd_store_tap"),row("update_notice",6,"upd_store_open"),
    row("update_notice",1,"upd_store_fail"),row("update_notice",3,"upd_required_tap"),
    row("update_notice",2,"upd_required_open"),row("update_notice",1,"upd_required_fail"),
    row("rating",23,"eligible"),row("rating",21,"requested"),row("rating",20,"returned"),
    row("rating_path",2,"review_why"),row("rating_path",3,"review_today_action"),row("rating_path",1,"review_today_idle"),
    row("update_adoption",10,"upd_after_store",ios),row("update_adoption",5,"upd_after_notice",ios),
    row("update_adoption",2,"upd_other",ios),
  ];
  const html = await show(signals);
  const [,first,second] = html.split(/<article id="b\d+">/);
  const android = first.split("</article>")[0];
  const apple = second.split("</article>")[0];
  assert.match(android,/Android 5\.2\.1/);
  assert.match(android,/Fullførte versjonskontroller.*57/);
  assert.match(android,/Google Play 13/);
  assert.match(android,/Google Play 39/);
  assert.match(android,/lagret svar stanset varsel 5/);
  assert.match(android,/i kø 17/);
  assert.match(android,/11 i alt · første visning 8 · påminnelse 3/);
  assert.match(android,/trykk 7 · godtatt av systemet 6 · feil 1/);
  assert.match(android,/trykk 3 · godtatt av systemet 2 · feil 1/);
  assert.match(android,/Test butikklenken/);
  assert.match(android,/aktuell 23 · forespurt 21 · systemkall fullført 20/);
  assert.match(android,/WHY lukket 2 · handling på Today 3 · åtte sekunder på Today 1/);
  assert.match(android,/R3 omfatter også eldre samtykker/);
  assert.match(android,/Stjerner registreres ikke/);
  assert.doesNotMatch(android,/etter godtatt butikklenke|annen overgang/);
  assert.match(apple,/iOS 5\.2\.2/);
  assert.match(apple,/etter godtatt butikklenke 10 · etter varsel 5 · annen overgang 2/);
  assert.match(apple,/ingen årsakssammenheng/);
  assert.doesNotMatch(apple,/10 \/ 7|Google Play|Ber appen om vurdering/);
  assert.doesNotMatch(html,/mm_update_|mm_rating|upd_play_available/);

  const prior = [row("qualified_offer",4,"free")];
  assert.doesNotMatch(await show(prior),/Når oppdateringen fram|Ber appen om vurdering/);
  assert.equal(await read(["--monthly"],prior.concat(signals)),await read(["--monthly"],prior));
});
