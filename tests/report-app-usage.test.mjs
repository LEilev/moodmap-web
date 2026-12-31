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
