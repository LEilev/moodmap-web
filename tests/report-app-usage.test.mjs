import test from "node:test";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { run } from "../scripts/report-app-usage.mjs";

// Every request uses an in-memory response, never a real credential or network connection.
const token = "u".repeat(40);
const env = { MM_METRICS_REPORT_TOKEN: token };
const now = Date.parse("2026-12-31T00:00:10Z");
const row = (event, n, fields = {}) => ({
  date: "2026-12-30", platform: "android", version: "5.2.0", build: "167",
  event: "mm_" + event, source: "none", detail: "none", plan: "none", age: "unknown", n, ...fields,
});
const ok = rows => Response.json({ v: 1, rows });
const report = (args, rows) => run(args, env, async () => ok(rows), now);

test("the fixed HTTPS destination receives only UTC parameters and the header credential", async () => {
  const output = await run([], env, async (url, init) => {
    assert.equal(url, "https://moodmap-app.com/api/app-metrics/report?days=7&end=2026-12-31");
    assert.equal(init.headers.Authorization, "Bearer " + token);
    assert.equal(init.redirect, "error");
    assert.equal(init.credentials, "omit");
    assert.equal(init.cache, "no-store");
    assert.equal(init.method, "GET");
    assert.ok(init.signal instanceof AbortSignal);
    return ok([]);
  }, now);
  assert.match(output, /2026-12-25 – 2026-12-31 UTC/);
  assert.match(output, /Ingen registrerte treff/);
  assert.doesNotMatch(output, new RegExp(token));
});

test("separate platform, version and build totals, a single price exit and no inferred conversion", async () => {
  const output = await report(["--all"], [
    row("paywall_offerings_loaded", 19), row("paywall_offerings_failed", 1, { detail: "offer_timeout" }),
    row("paywall_screen_viewed", 3), row("paywall_exit_stage", 1, { detail: "no_price" }),
    row("paywall_price_result", 1, { detail: "no_price" }),
    row("purchase_succeeded", 1, { platform: "ios", version: "5.2.1", build: "1.0.322", plan: "yearly" }),
    row("session_started", 2, { version: "5.2.1", build: "169" }),
    row("session_started", 3, { version: "5.2.1", build: "169" }),
  ]);
  assert.match(output, /Android 5.2.0 · bygg 167 · registrert 25/);
  assert.match(output, /Android 5.2.1 · bygg 169 · registrert 5/);
  assert.match(output, /iOS 5.2.1 · bygg 1.0.322 · registrert 1/);
  assert.match(output, /OK 19 · feil 1/);
  assert.match(output, /vist 3 · pris lastet 0 · prisfeil 0 · lukket uten pris 1/);
  assert.match(output, /mm_session_started  5/);
  assert.match(output, /testkjøp/);
  assert.doesNotMatch(output, /%/);
  assert.doesNotMatch(output.split("iOS 5.2.1")[0], /mm_purchase_succeeded/);
});

test("WHY, repeat taps and opt-ins remain separate from purchases and each other", async () => {
  const rows = [
    row("why_duration", 2, { source: "bond", detail: "less_10s" }),
    row("why_visible", 3, { source: "why", detail: "bond" }),
    row("why_end_reached", 2), row("repeat_tap", 7, { source: "deck", detail: "self" }),
    row("analytics_enabled", 1, { source: "onboarding", detail: "d0" }),
    row("feature_reached", 3, { detail: "why" }),
    row("why_visible", 17, { platform: "ios" }),
    row("why_duration", 18, { build: "168" }),
  ];
  const args = ["--platform", "android", "--build", "167"];
  const output = await report(args, rows);
  assert.match(output, /WHY  vist 3 · rullet 0 · slutten vist 2/);
  assert.match(output, /deck\/self 7/);
  assert.match(output, /bond\/less_10s 2/);
  assert.match(output, /onboarding 1/);
  assert.match(output, /samtykke  why 3/);
  assert.doesNotMatch(output, /iOS|bygg 168/);
  const focused = await report([...args, "--event", "mm_why_duration"], rows);
  assert.match(focused, /2026-12-30\/bond\/less_10s\/none\/unknown 2/);
  assert.doesNotMatch(focused, /WHY  vist|Gjentatte trykk/);
});

test("413 splits inclusive days without double counting, and fails closed on one oversized day", async () => {
  const windows = [];
  const output = await run(["--days", "5", "--end", "2026-12-30"], env, async url => {
    const params = new URL(url).searchParams;
    windows.push(params.toString());
    if (windows.length === 1) return new Response(null, { status: 413 });
    return ok([row("analytics_enabled", Number(params.get("days")), { date: params.get("end") })]);
  }, now);
  assert.deepEqual(windows, ["days=5&end=2026-12-30", "days=2&end=2026-12-27", "days=3&end=2026-12-30"]);
  assert.match(output, /Deling slått på 5/);
  assert.doesNotMatch(output, /ufullstendig/);
  await assert.rejects(run(["--days", "1"], env, async () => new Response(null, { status: 413 }), now), /for stor/);
});

test("date limits, unexpected arguments, and missing credentials fail before fetching", async () => {
  let calls = 0;
  const request = async () => { calls++; return ok([]); };
  for (const args of [["--days", "91"], ["--days", "0"], ["--days", "2.5"], ["--end", "2026-11-31"],
    ["--end", "2027-01-01"], ["--days", "90", "--end", "2026-12-30"], ["--platform", "web"],
    ["--event", "name?url=abc"], ["--days", "2", "--days", "5"], ["--event"], ["--all", "--event", "mm_event"],
    ["--url", "https://example.org"], ["--token", token]]) {
    await assert.rejects(run(args, env, request, now), error => !error.message.includes(token));
  }
  await assert.rejects(run([], {}, request, now), /MM_METRICS_REPORT_TOKEN/);
  assert.match(await run(["--help"], {}, request, now), /--days/);
  assert.equal(calls, 0);
  await run(["--days", "90"], env, request, now);
  assert.equal(calls, 1);
});

test("network failures, redirects, invalid data and reflected credentials never yield partial or raw output", async () => {
  for (const request of [
    async () => { throw new Error(token); },
    async () => new Response(token, { status: 401 }),
    async () => new Response(token, { status: 503 }),
    async () => new Response(token, { status: 302 }),
    async () => ({ status: 200, redirected: true, json: () => ({ v: 1, rows: [] }) }),
    async () => ({ status: 200, url: "https://example.org", json: () => ({ v: 1, rows: [] }) }),
    async () => ok([row("why_duration", 1, { detail: token })]),
    async () => ok([row("why_end_reached", -1)]),
    async () => ok([row("why_end_reached", 1, { extra: "data" })]),
    async () => ok([row("why_end_reached", 1, { date: "2025-01-01" })]),
    async () => ok([row("why_end_reached", 1, { source: "test\nline" })]),
    async () => new Response("invalid " + token),
  ]) await assert.rejects(run([], env, request, now), err => !err.message.includes(token));
});

test("the standalone CLI prints help and rejects a missing key without making a request", () => {
  const script = fileURLToPath(new URL("../scripts/report-app-usage.mjs", import.meta.url));
  const show = spawnSync(process.execPath, [script, "--help"], { encoding: "utf8", env: {} });
  assert.equal(show.status, 0);
  assert.match(show.stdout, /--days 7/);
  const missing = spawnSync(process.execPath, [script], { encoding: "utf8", env: {} });
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /MM_METRICS_REPORT_TOKEN/);
  assert.equal(missing.stdout, "");
});

test("Today periods, qualifying displays and later control use are distinct counts", async () => {
  const output = await report(["--all"], [
    row("move_window", 10, { source: "today" }),
    row("move_reach", 8, { source: "today", detail: "any_move" }),
    row("move_reach", 7, { source: "today", detail: "free" }),
    row("move_reach", 5, { source: "today", detail: "locked" }),
    row("move_reach", 6, { source: "today", detail: "why" }),
    row("move_action", 2, { source: "today", detail: "why" }),
    row("move_visible", 5, { source: "bond", detail: "free" }),
    row("move_visible", 8, { source: "read", detail: "free" }),
    row("move_delay", 6, { source: "today", detail: "less_3s" }),
    row("why_visible", 9), row("feature_reached", 4, { detail: "why_button" }),
  ]);
  assert.match(output, /målbare perioder på Today 10 · perioder med synlig grep 8/);
  assert.match(output, /Perioder med synlig innhold  gratis 7 · låst 5 · WHY-knapp 6/);
  assert.match(output, /trykk etter visning av samme type  låst 0 · WHY-knapp 2/);
  assert.match(output, /Enkeltvisninger  gratis 13/);
  assert.match(output, /bond\/free 5 · read\/free 8/);
  assert.match(output, /Tid til første synlige grep  1–<3 s 6/);
  assert.match(output, /WHY  vist 9/);
  assert.doesNotMatch(output, /%/);
});

test("independent UTC counts do not create a conversion or imply that a missing event was recorded", async () => {
  const output = await report([], [row("move_action", 4, { detail: "tabs" }), row("paywall_offerings_failed", 9)]);
  assert.match(output, /Perioder med trykk .*faner 4/);
  assert.match(output, /Null betyr ingen registreringer/);
  assert.doesNotMatch(output, /Kjent utfall|Ved lukking|%|NaN|Infinity/);
  const old = await report([], [row("feature_reached", 2, { detail: "why" }), row("paywall_exit_stage", 3, { detail: "no_price" })]);
  assert.match(old, /Trinn ved lukking  uten pris 3/);
  assert.doesNotMatch(old, /målbare perioder|Kjent utfall/);
});

test("exit results, last actions and store signals stay separate", async () => {
  const rows = [
    row("paywall_decision", 4, { source: "bond", plan: "yearly", detail: "seen_no_tap" }),
    row("paywall_decision", 1, { source: "read", detail: "closed_loading" }),
    row("paywall_decision", 2, { source: "read", detail: "cancelled" }),
    row("paywall_exit_stage", 5, { detail: "seen_no_tap" }),
    row("paywall_no_tap_context", 1, { detail: "switched" }),
    row("paywall_no_tap_context", 3, { detail: "none" }),
    row("paywall_cta_delay", 2, { detail: "less_1s" }),
    row("paywall_cta_exit_delay", 4, { detail: "longer" }),
    row("paywall_plan_switch", 1, { detail: "monthly_to_yearly" }),
    row("paywall_scroll_started", 4), row("paywall_scroll_bottom", 1),
    row("paywall_plan_selected", 3), row("paywall_plan_reselected", 2),
    row("paywall_confirmation_action", 1, { detail: "system_back" }),
    row("purchase_cancelled", 2, { source: "read", plan: "monthly" }),
    row("purchase_failed", 1, { source: "self", detail: "rc_10" }),
  ];
  const output = await report([], rows);
  assert.match(output, /Vi kjenner ikke motivet/);
  assert.match(output, /Utvidet deling · kjent utfall ved lukking  under prislasting 1 · knapp synlig uten trykk 4 · avbrutt 2/);
  assert.match(output, /Trinn ved lukking  knapp synlig uten trykk 5/);
  assert.doesNotMatch(output, /knapp synlig uten trykk 9|%/);
  assert.match(output, /byttet abonnement 1 · ingen av disse handlingene 3/);
  assert.match(output, /til første trykk  250–999 ms 2/);
  assert.match(output, /til lukking uten trykk  ≥30 s 4/);
  assert.match(output, /måned til år 1/);
  assert.match(output, /rullet 4 · nådde bunnen 1 · valgte samme plan igjen 2/);
  assert.match(output, /bekreftelsesskjermen  tilbake 1/);
  assert.match(output, /Avbrutt kjøp  read\/monthly 2/);
  assert.match(output, /Kjøpsfeil  self\/rc_10 1/);
  const full = await report(["--all"], rows);
  assert.match(full, /bond\/yearly\/seen_no_tap 4/);
  assert.match(full, /mm_paywall_plan_selected  3/);
  const focus = await report(["--event", "mm_paywall_decision"], rows);
  assert.match(focus, /2026-12-30\/bond\/seen_no_tap\/yearly\/unknown 4/);
  assert.doesNotMatch(focus, /Avbrutt kjøp|Kjøpsfeil/);
});

test("environment counts come only from the explicit counter and are separate from success", async () => {
  const output = await report([], [
    row("purchase_succeeded", 7),
    row("purchase_environment", 2, { detail: "sandbox" }),
    row("purchase_environment", 1, { detail: "production" }),
    row("purchase_environment", 1, { detail: "unknown" }),
    row("purchase_succeeded", 1, { platform: "ios", build: "1.0.322" }),
  ]);
  assert.match(output, /Kjøpsmiljø  test 2 · produksjon 1 · ukjent 1/);
  assert.match(output, /meldt fullført 7/);
  assert.doesNotMatch(output.split("iOS 5.2.0")[1], /Kjøpsmiljø/);
  assert.match(output, /Bekreft inntekt/);
});

test("prior use takes the milestone measured at offer opening, independently of other WHY counts", async () => {
  const output = await report(["--all"], [
    row("paywall_prior_use", 3, { source: "self", plan: "yearly", detail: "none" }),
    row("paywall_prior_use", 5, { source: "bond", plan: "yearly", detail: "why" }),
    row("paywall_prior_use", 1, { source: "read", plan: "yearly", detail: "free" }),
    row("tap_prior_use", 1, { source: "bond", plan: "monthly", detail: "why" }),
    row("why_end_reached", 9), row("feature_reached", 12, { detail: "why" }),
    row("paywall_cta_tapped", 4),
  ]);
  assert.match(output, /Før tilbudet åpnet · høyeste registrerte nivå siden samtykket/);
  assert.match(output, /Tilbudsvisninger  WHY vist 5 · gratis grep 1 · ingen slik måling 3/);
  assert.match(output, /Første kjøpstrykk per visning  WHY vist 1/);
  assert.match(output, /bond\/monthly\/why 1/);
  assert.doesNotMatch(output, /%|slutten av WHY 9/);
  const legacy = await report([], [row("why_end_reached", 6), row("paywall_cta_tapped", 1)]);
  assert.doesNotMatch(legacy, /Før tilbudet åpnet/);
});

test("shortcut taps, visible periods and subsequent free Move exposures have independent counters", async () => {
  const output = await report(["--all"], [
    row("move_shortcut_tapped", 8, { source: "today" }),
    row("move_shortcut_landed", 3, { source: "today", detail: "less_3s" }),
    row("move_window", 7, { source: "today" }),
    row("move_visible", 9, { detail: "shortcut", source: "today" }),
    row("move_visible", 11, { detail: "free", source: "plan" }),
    row("move_reach", 6, { detail: "shortcut", source: "today" }),
    row("move_action", 4, { detail: "shortcut", source: "today" }),
  ]);
  assert.match(output, /godkjente trykk 8 · gratis grep synlig innen 10 s etter trykk 3/);
  assert.match(output, /Tid fra snarveitrykk til registrert visning  1–<3 s 3/);
  assert.match(output, /Perioder med synlig innhold  snarvei 6/);
  assert.match(output, /etter visning av samme type  snarvei 4/);
  assert.match(output, /Enkeltvisninger  gratis 11 · snarvei 9/);
  assert.doesNotMatch(output, /%/);
  const early = await report([], [row("move_shortcut_tapped", 2, { source: "today" })]);
  assert.match(early, /godkjente trykk 2 · gratis grep synlig innen 10 s etter trykk 0/);
  assert.doesNotMatch(early, /Perioder med trykk/);
  const legacy = await report([], [row("move_visible", 8, { detail: "free", source: "plan" })]);
  assert.doesNotMatch(legacy, /Snarvei til Dagens grep/);
});

test("521 return covers complete entry groups across builds and keeps zeros, overlapping flags and language separate",async()=>{
  const week = Date.parse("2026-11-12T00:00:00Z");
  const source = "wk"+(Math.floor(week/604800000)%16);
  const g=(event,n,detail,offset=0)=>row(event,n,{detail,source,build:offset?"169":"168",date:new Date(week+offset*86400000).toISOString().slice(0,10)});
  const rows=[g("entry",20,"all"),g("entry",5,"why"),g("entry_lang",4,"no"),
    g("entry_d7",7,"all",8),g("entry_d7",3,"why",8),g("entry_lang_d7",2,"no",8)];
  const out=await report(["--days","60"],rows);
  assert.match(out,/2026-11-12 – 2026-11-18/);
  assert.match(out,/WHY vist.*D7 3\/5 \(60 %\)/);
  assert.match(out,/ingen målt WHY.*D7 4\/15 \(27 %\)/);
  assert.match(out,/Språk ved valg no.*D7 2\/4/);
  assert.match(out,/alle .*D30 0\/20/);
  assert.doesNotMatch(await report(["--days","60","--build","168"],rows),/D7 3\/5/);
  assert.doesNotMatch(await report(["--days","60","--event","mm_entry"],rows),/D7 3\/5/);
});
test("521 incomplete group does not become 0% retention and diagnostics avoid promises of actual reviews",async()=>{
  const source="wk"+(Math.floor(now/604800000)%16);
  const out=await report(["--days","14"],[
    row("entry",3,{source,detail:"all"}),row("rating",1,{detail:"requested"}),
    row("qualified_offer",4,{detail:"free"}),row("qualified_tap",2,{detail:"free"}),
    row("qualified_paid",1,{detail:"free"}),row("language_step",4,{source:"no",detail:"ready"}),
    row("notification_use",1,{detail:"free"}),row("today_window",2),row("today_depth",1,{detail:"p50"}),
    row("activation_delay",1,{detail:"active_on_return"}),
  ]);
  assert.match(out,/Ingen fullførte startuker/);
  assert.doesNotMatch(out,/D1 0\/3/);
  assert.match(out,/gratis grep  4 \/ 2 \/ 1/);
  assert.match(out,/no  0 \/ 0 \/ 0 \/ 4 \/ 0 \/ 0/);
  assert.match(out,/50 % 1/);
  assert.match(out,/allerede aktiv ved svar 1/);
  assert.match(out,/bekrefter verken vist dialog eller avgitt vurdering/);
});

test("R5 text uses each calendar source separately and rejects foreign combinations before rendering", async()=>{
  const item = (metric, n, overrides={}) => row("unique_" + metric, n,
    { source:"r5_day", detail:"tier_free", ...overrides });
  const rows = [item("active",4),item("new",1),item("returning",3),item("why",2),
    item("active",6,{source:"r5_week"}),item("new",6,{source:"r5_week"})];
  const normal = await report([],rows);
  assert.match(normal,/DAU 2026-12-30/);
  assert.match(normal,/WAU 2026-12-28 – 2026-12-31/);
  assert.match(normal,/Gratis  aktive 4 · nye 1 · tilbake 3/);
  assert.match(normal,/Så WHY 2/);
  assert.doesNotMatch(normal,/registrert 22|10 aktive|Henting av abonnementer/);
  assert.match(await report([],[item("active",4)]),/Ufullstendig datagrunnlag/);
  const all = await report(["--all"],rows);
  for (const name of ["active","new","returning","why"]) assert.ok(all.includes("mm_unique_"+name));
  assert.doesNotMatch(all,/mm_unique_offer|mm_unique_installed/);
  const build = await report(["--all","--build","167"],rows);
  assert.match(build,/r5_week  tier_free  mm_unique_active  6/);
  const focus = await report(["--event","mm_unique_active"],rows);
  assert.match(focus,/2026-12-30\/r5_day\/tier_free\/none\/unknown 4/);
  assert.doesNotMatch(focus,/registrert 10/);
  for (const invalid of [{detail:"tier_other"},{source:"r5_year"},{plan:"monthly"},{age:"d0"},
    {event:"mm_unique_other"},{event:"mm_why_visible"},{n:40001}]) {
    await assert.rejects(report([], [item("active",1,invalid)]));
  }
});

test("local release summary covers all version sources, blocking, dismissal and review failures", async () => {
  const checks = ["play_available","play_current","apple_available","apple_current","web_available","web_current",
    "cache_available","cache_current","fallback_available","fallback_current","cache_veto","unavailable",
    "incompatible","offline","required","check_error"];
  const notices = ["queued","deferred","snoozed","muted","later","dismiss"];
  const output = await report([], [
    ...checks.map((key,i) => row("update_check",i+1,{detail:"upd_"+key})),
    ...notices.map((key,i) => row("update_notice",i+17,{detail:"upd_"+key})),
    row("rating",23,{detail:"unavailable"}),row("rating",24,{detail:"error"}),
    row("rating",25,{detail:"settings"}),row("rating_path",26,{detail:"review_today_action"}),
    row("rating",19,{detail:"settings_open"}),row("rating",6,{detail:"settings_failed"}),
  ]);
  assert.match(output,/Fullførte versjonskontroller  136/);
  assert.match(output,/Google Play 1 · App Store 3 · server 5 · lagret svar 7 · reservekilde 9/);
  assert.match(output,/Google Play 2 · App Store 4 · server 6 · lagret svar 8 · reservekilde 10/);
  assert.match(output,/lagret svar stanset varsel 11 · ingen avklaring 12 · uforenlig systemversjon 13 · frakoblet 14 · oppdatering påkrevd 15 · feil 16/);
  assert.match(output,/i kø 17 · utsatt 18 · ventetid før påminnelse 19 · dempet 20/);
  assert.match(output,/senere 21 · lukket 22/);
  assert.match(output,/utilgjengelig 23 · feil 24\n/);
  assert.match(output,/Vurder MoodMap i Innstillinger  trykk 25 · godtatt av systemet 19 · feil 6/);
  assert.match(output,/Test vurderingslenken i Innstillinger/);
  assert.match(output,/handling på Today 26/);
  assert.match(output,/Kontroller om versjonskilden/);
  assert.match(output,/Undersøk feil i vurderingskallet/);
  assert.doesNotMatch(output,/Visninger av oppdateringsvarselet/);
});

test("queue is not an impression, and raw detail view remains independent of release advice", async () => {
  const rows = [row("update_notice",4,{detail:"upd_queued"}),row("rating",2,{detail:"unavailable"})];
  const summary = await report([],rows);
  assert.match(summary,/ingen visning ble registrert/);
  assert.match(summary,/Sjekk om butikken støtter/);
  assert.doesNotMatch(summary,/R3 omfatter også eldre samtykker/);
  const details = await report(["--event","mm_update_notice"],rows);
  assert.match(details,/upd_queued/);
  assert.doesNotMatch(details,/Når oppdateringen fram|Ber appen om vurdering/);
  assert.doesNotMatch(await report([],[row("session_started",1)]),/Når oppdateringen fram|Ber appen om vurdering/);
});
