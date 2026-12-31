import assert from "node:assert/strict";
import test from "node:test";
import { ingestAppMetrics, reportAppMetrics } from "../src/lib/app-metrics.mjs";

const env = { MM_METRICS_ENABLED: "1", MM_METRICS_REPORT_TOKEN: "only-in-this-test".repeat(3) };
const now = Date.parse("2026-12-19T23:59:59Z");
const row = { event: "mm_paywall_screen_viewed", source: "risk", plan: "none", age: "d0", detail: "none", n: 1 };
const entry = { v: 1, batch: "0123456789abcdef".repeat(2), platform: "android", version: "5.1.1", build: "311", rows: [row] };
const url = "https://moodmap-app.com/api/app-metrics";
const payload = (data, headers = {}, query = "") => new Request(url + query, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  body: typeof data === "string" || data instanceof Uint8Array ? data : JSON.stringify(data),
});
const report = (query, auth = "Bearer " + env.MM_METRICS_REPORT_TOKEN) =>
  new Request(url + "/report" + query, { headers: { Authorization: auth } });

function stub() {
  const writes = [], reads = [];
  return {
    reads, writes, results: new Map(),
    async eval(script, keys, args) {
      writes.push({ script, keys, args });
      return 1;
    },
    pipeline() {
      const keys = [];
      return {
        hgetall(key) { keys.push(key); reads.push(key); return this; },
        exec: async () => keys.map(key => this.results.get(key) ?? null),
      };
    },
  };
}

test("app metrics stay disabled without server opt-in, Redis and a dedicated report secret", async () => {
  const redis = stub();
  for (const config of [
    { redis, env: {} },
    { redis: null, env },
    { redis, env: { ...env, MM_METRICS_ENABLED: "0" } },
    { redis, env: { ...env, MM_METRICS_REPORT_TOKEN: "too-short" } },
    { redis, env: { ...env, MM_METRICS_REPORT_TOKEN: " ".repeat(64) } },
  ]) {
    assert.equal((await ingestAppMetrics(payload(entry), config)).status, 503);
    assert.equal((await reportAppMetrics(report(""), config)).status, 503);
  }
  assert.equal(redis.writes.length + redis.reads.length, 0);
});

test("ingress writes only validated dimensions and anonymous counters, using the UTC server day", async () => {
  const redis = stub();
  const result = await ingestAppMetrics(payload({ ...entry, rows: [row, { ...row, n: 2 }] }, {
    Cookie: "user=private", "User-Agent": "Device model", "x-forwarded-for": "127.0.0.1",
  }), { redis, env, now });
  assert.equal(result.status, 204);
  assert.match(result.headers.get("cache-control"), /no-store/);
  assert.equal(result.headers.get("access-control-allow-origin"), null);
  assert.equal(result.headers.get("set-cookie"), null);
  assert.equal(redis.writes.length, 1);
  const { keys, args } = redis.writes[0];
  assert.equal(keys[0], "mm:{metrics-v1}:day:2026-12-19");
  assert.equal(args[0] * 1000, Date.parse("2027-03-19T00:00:00Z"));
  assert.deepEqual(args.slice(4), ["android|5.1.1|311|mm_paywall_screen_viewed|risk|none|d0|none", 3]);
  const retained = JSON.stringify({ keys, args });
  assert.doesNotMatch(retained, /127\.0\.0\.1|Device model|private|only-in-this-test|0123456789abcdef/);
  const ios = { ...entry, platform: "ios", build: "1.0.313" };
  assert.equal((await ingestAppMetrics(payload(ios), { redis, env, now: now + 2000 })).status, 204);
  assert.equal(redis.writes[1].keys[0], "mm:{metrics-v1}:day:2026-12-20");
  assert.equal(keys[1], redis.writes[1].keys[1]); // same nonce across midnight
  assert.ok(redis.writes[1].args[4].startsWith("ios|5.1.1|1.0.313|"));
});

test("split counters for the same cell sum without discarding a batch or undercounting a report", async () => {
  const redis = stub();
  const key = "mm:{metrics-v1}:day:2026-12-19";
  const full = { ...row, n: 50 };
  for (const [rows, total] of [[[full, row], 51], [Array(40).fill(full), 2000]]) {
    assert.equal((await ingestAppMetrics(payload({ ...entry, rows }), { redis, env, now })).status, 204);
    const [field, n] = redis.writes.at(-1).args.slice(4);
    assert.equal(n, total);
    redis.results.set(key, { [field]: 20000 * total });
    const response = await reportAppMetrics(report("?days=1"), { redis, env, now });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).rows[0].n, 20000 * total);
  }
});

test("unexpected fields, identifiers, dates, content, invalid counts and out-of-contract builds reject the entire batch", async () => {
  const redis = stub();
  for (const input of [
    null, [], 1, "not JSON", new Uint8Array([0xFF]), { ...entry, v: "1" }, { ...entry, user: 1 },
    { ...entry, batch: "device" }, { ...entry, platform: "web" }, { ...entry, version: "future" },
    { ...entry, build: 1 }, { ...entry, build: "1234567890123456789" }, { ...entry, build: "x|y" },
    { ...entry, rows: [] }, { ...entry, rows: Array(41).fill(row) },
    ...[
      null, [], { extra: false }, { n: 0 }, { n: "1" }, { n: 1.5 }, { n: -2 }, { n: 51 },
      { n: true }, { user_id: "test" }, { request_id: "abc" }, { content_id: "daily.pms.9" },
      { text: "test" }, { cycle_day: 3 }, { date: "2026-01-01" }, { source: "__proto__" },
      { event: "mm_analytics_declined" }, { event: "mm_analytics_disabled" },
      { screen_text: "private" }, { note: "private" }, { question_id: "private" },
      { x: 34, y: 192 }, { timestamp: 123456 }, { session_id: "example" },
      { event: "unregistered" }, { source: "risk|another" }, { detail: "arbitrary-text" },
      { plan: { id: "yearly" } }, { age: "2026-12-19" },
    ].map(change => ({ ...entry, rows: [row, !change || Array.isArray(change) ? change : { ...row, ...change }] })),
  ]) {
    assert.equal((await ingestAppMetrics(payload(input), { redis, env, now })).status, 400);
  }
  assert.equal(redis.writes.length, 0);
});

test("ingress rejects queries, non-JSON, content encoding and oversized streams without writing", async () => {
  const redis = stub();
  for (const [request, status] of [
    [payload(entry, {}, "?email=private"), 400],
    [payload(entry, { "Content-Type": "text/plain" }), 415],
    [payload(entry, { "Content-Encoding": "gzip" }), 415],
    [payload(entry, { "Content-Length": "20481" }), 413],
    [payload(" ".repeat(20481) + JSON.stringify(entry)), 413],
  ]) {
    assert.equal((await ingestAppMetrics(request, { redis, env, now })).status, status);
  }
  assert.equal(redis.writes.length, 0);
});

test("retries are acknowledged and limits and storage errors are explicit", async () => {
  for (const [code, expected] of [[0, 204], [-1, 429], [-2, 429], [null, 503], ["error", 503]]) {
    const redis = { eval: async () => { if (code === "error") throw new Error("internal"); return code; } };
    const response = await ingestAppMetrics(payload(entry), { redis, env, now });
    assert.equal(response.status, expected);
    if (expected === 429) assert.ok(Number(response.headers.get("retry-after")) >= 1);
    assert.equal(await response.text(), "");
  }
});

test("report requires the exact Bearer token and rejects other filters, dates and oversized windows", async () => {
  const redis = stub();
  for (const candidate of ["", "Bearer bad", "Basic " + env.MM_METRICS_REPORT_TOKEN,
    "Bearer " + env.MM_METRICS_REPORT_TOKEN.replace("only", "else")]) {
    const response = await reportAppMetrics(report("?token=" + env.MM_METRICS_REPORT_TOKEN, candidate), { redis, env, now });
    assert.equal(response.status, 401);
    assert.match(response.headers.get("cache-control"), /no-store/);
  }
  for (const filter of ["?token=x", "?days=0", "?days=91", "?days=0x15", "?days=1&days=2", "?days=1.2",
    "?end=2026-12-20", "?end=2026-11-31", "?days=90&end=2026-12-18", "?days=1&end=2026-12-01&end=2026-12-02"]) {
    assert.equal((await reportAppMetrics(report(filter), { redis, env, now })).status, 400);
  }
  assert.equal(redis.reads.length, 0);
});

test("report yields aggregates only, supports UTC pagination, and never returns malformed backend data", async () => {
  const redis = stub();
  const field = "android|5.1.1|311|mm_paywall_screen_viewed|risk|none|d0|none";
  const key = "mm:{metrics-v1}:day:2026-12-18";
  redis.results.set(key, { [field]: 542 });
  const response = await reportAppMetrics(report("?days=90"), { redis, env, now });
  assert.equal(response.status, 200);
  assert.equal(redis.reads.length, 90);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
  assert.equal(response.headers.get("set-cookie"), null);
  assert.match(response.headers.get("cache-control"), /private, no-store/);
  assert.deepEqual(await response.json(), { v: 1, rows: [{ date: "2026-12-18", platform: "android",
    version: "5.1.1", build: "311", ...row, n: 542 }] });
  assert.deepEqual(await (await reportAppMetrics(report("?days=2&end=2026-12-17"), { redis, env, now })).json(),
    { v: 1, rows: [] });
  for (const hash of [{ "unexpected|field": 1 }, { [field]: "invalid" }, { [field]: -1 }, true]) {
    redis.results.set(key, hash);
    assert.equal((await reportAppMetrics(report(""), { redis, env, now })).status, 503);
  }
  redis.pipeline = () => { throw new Error("private"); };
  assert.equal((await reportAppMetrics(report(""), { redis, env, now })).status, 503);
});

test("large reports fail explicitly rather than returning truncated totals", async () => {
  const redis = stub();
  const hash = {};
  for (let i = 0; i < 2300; i++) hash["ios|5.1.1|" + i + "|mm_paywall_screen_viewed|risk|none|d0|none"] = 1;
  for (let d = 16; d < 20; d++) redis.results.set("mm:{metrics-v1}:day:2026-12-" + d, hash);
  const response = await reportAppMetrics(report("?days=4"), { redis, env, now });
  assert.equal(response.status, 413);
  assert.deepEqual(await response.json(), { error: "shorten_window" });
});

test("release accepts old and diagnostic counters together and blocks free-form failures", async () => {
  const redis = stub();
  const diagnostics = { ...row, event: "mm_notifications_sync_failed", source: "notification", detail: "readback_empty" };
  const check = { ...diagnostics, event: "mm_notifications_check_result", detail: "n03" };
  const request = (extra) => payload({ ...entry, rows: [row, diagnostics, check, extra] });
  const accepted = await ingestAppMetrics(request({ ...row, event: "mm_science_question_opened", source: "science", detail: "featured" }), { redis, env, now });
  assert.equal(accepted.status, 204);
  assert.equal(redis.writes.length, 1);
  for (const extra of [{ ...diagnostics, detail: "raw-error" }, { ...check, message: "sensitive" }]) {
    const rejected = await ingestAppMetrics(request(extra), { redis, env, now });
    assert.equal(rejected.status, 400);
  }
  assert.equal(redis.writes.length, 1);
});

test("R3 accepts old records and bounded future releases, including UTC retention and early milestones", async () => {
  const redis = stub();
  const newRow = { ...row, source: "onboarding", age: "unknown" };
  const rows = [
    { ...newRow, event: "mm_analytics_enabled", detail: "d0" },
    { ...newRow, event: "mm_early_funnel", detail: "offer" },
    { ...newRow, event: "mm_optin_day", detail: "d30", source: "settings" },
    { ...newRow, event: "mm_notifications_exact_alarm_settings_opened", source: "notification" },
    { ...row, event: "mm_calendar_date_selected" },
  ];
  const next = { ...entry, version: "5.2.0", rows };
  assert.equal((await ingestAppMetrics(payload(next), { redis, env, now })).status, 204);
  const write = redis.writes[0];
  const values = write.args.slice(4);
  redis.results.set(write.keys[0], Object.fromEntries(rows.map((_, i) => values.slice(i * 2, i * 2 + 2))));
  const output = await reportAppMetrics(report("?days=1"), { redis, env, now });
  assert.equal(output.status, 200);
  const found = (await output.json()).rows;
  assert.equal(found.length, rows.length);
  assert.ok(found.every(r => r.version === next.version));
  for (const version of ["5.1", "5.1.1-other", "5.2.0|bad", "10000.0.0", null, ["5.1.1"]]) {
    assert.equal((await ingestAppMetrics(payload({ ...next, version }), { redis, env, now })).status, 400);
  }
  for (const bad of [{ ...rows[0], source: "today" }, { ...rows[1], source: "settings" },
    { ...rows[1], detail: "monthly" }, { ...rows[1], age: "d1" }, { ...rows[2], plan: "yearly" },
    { ...rows[2], detail: "d0" }, { ...rows[2], detail: "d9" }, { ...rows[2], date: "2026-12-20" }]) {
    assert.equal((await ingestAppMetrics(payload({ ...next, rows: [bad] }), { redis, env, now })).status, 400);
  }
  assert.equal(redis.writes.length, 1);
});

test("reports keep legacy counts alongside bounded interactions across app versions", async () => {
  const redis = stub();
  const controls = [
    ["mm_navigation_tab_tapped", "today"],
    ["mm_command_deck_tab_reselected", "deck"],
    ["mm_deck_jump_tapped", "deck"],
    ["mm_locked_surface_pressed", "deck"],
    ["mm_why_visible", "why"],
    ["mm_why_scrolled", "why"],
    ["mm_why_end_reached", "why"],
    ["mm_why_closed", "why", "end_reached"],
    ["mm_why_duration", "why", "less_10s"],
    ["mm_calendar_month_arrow", "calendar"],
    ["mm_calendar_month_swiped", "calendar"],
    ["mm_calendar_cell_tapped", "calendar"],
    ["mm_calendar_today_tapped", "calendar"],
    ["mm_calendar_symbols_toggled", "calendar"],
    ["mm_calendar_overview_toggled", "calendar"],
    ["mm_calendar_about_toggled", "calendar"],
    ["mm_feature_reached", "why"],
    ["mm_repeat_tap", "deck", "jumpto"],
    ["mm_repeat_tap", "deck", "locked_surface"],
    ["mm_settings_legal_link_tapped", "settings", "privacy"],
    ["mm_settings_legal_link_tapped", "settings", "terms"],
    ["mm_settings_legal_link_tapped", "settings", "eula"],
  ].map(([event, source, detail = "none"]) => ({
    event, source, detail, plan: "none", age: "unknown", n: 2,
  }));
  const legacy = { ...entry, rows: [row, { ...row, event: "mm_calendar_date_selected" }] };
  const current = { ...entry, version: "5.2.1", batch: "ab".repeat(16), rows: controls };
  const expected = [];
  for (const packet of [legacy, current]) {
    assert.equal((await ingestAppMetrics(payload(packet), { redis, env, now })).status, 204);
    const { keys, args } = redis.writes.at(-1);
    const day = redis.results.get(keys[0]) ?? {};
    for (let i = 4; i < args.length; i += 2) day[args[i]] = args[i + 1];
    redis.results.set(keys[0], day);
    const { platform, version, build } = packet;
    for (const count of packet.rows) expected.push({ date: "2026-12-19", platform, version, build, ...count });
  }
  const response = await reportAppMetrics(report("?days=1"), { redis, env, now });
  assert.equal(response.status, 200);
  const counts = (await response.json()).rows;
  assert.equal(counts.length, expected.length);
  assert.deepEqual(new Set(counts), new Set(expected));
  for (const unsafe of [
    { detail: "2026-12-19" }, { detail: "12345ms" }, { source: "selected_day_21" },
    { content_id: "example" }, { note_text: "example" }, { scroll_offset: 42 },
  ]) {
    const rows = [controls[0], { ...controls[11], ...unsafe }];
    assert.equal((await ingestAppMetrics(payload({ ...current, rows }), { redis, env, now })).status, 400);
  }
  assert.equal(redis.writes.length, 2);
});

test("Today and offer diagnostics reject incompatible dimensions and never accept raw visibility data", async () => {
  const redis = stub();
  const exposure = { event: "mm_move_visible", source: "read", age: "unknown", plan: "none", detail: "free", n: 1 };
  const change = { ...row, event: "mm_paywall_plan_switch", detail: "yearly_to_monthly", plan: "monthly" };
  const submit = rows => ingestAppMetrics(payload({ ...entry, rows }), { redis, env, now });
  const valid = [exposure, change, { ...row, event: "mm_paywall_decision", detail: "ready_unseen" },
    { ...row, event: "mm_purchase_environment", detail: "unknown" }];
  assert.equal((await submit(valid)).status, 204);
  for (const bad of [
    { ...exposure, x: 42 }, { ...exposure, duration: 1200 }, { ...exposure, age: "d0" },
    { ...exposure, source: "calendar" }, { ...exposure, detail: "monthly_only" },
    { ...exposure, plan: "monthly" }, { ...change, plan: "yearly" },
    { ...change, event: "mm_purchase_environment", detail: "today" },
    { ...change, event: "mm_paywall_decision", detail: "sandbox" },
    { ...change, environment: "production" }, { ...change, transactionId: "example" },
  ]) assert.equal((await submit([exposure, bad])).status, 400);
  assert.equal(redis.writes.length, 1);
});

test("521 groups are closed counters, language and entry week cannot be attached to other events", async () => {
  const redis = stub();
  const base = { ...row, age:"unknown", source:"none", plan:"none" };
  const status = async props => (await ingestAppMetrics(payload({ ...entry, rows:[{ ...base,...props }] }),{ redis,env,now })).status;
  for (const [event,source,detail] of [
    ["entry","wk0","all"], ["entry_d7","wk15","multi"], ["entry_lang_d7","wk12","pt-BR"],
    ["language_step","zh-Hans","ready"], ["qualified_offer","none","why_button"],
    ["qualified_paid","none","end_reached"], ["quality","none","why_no_layout"],
    ["today_depth","none","p50"], ["rating","none","requested"],
  ]) assert.equal(await status({ event:"mm_"+event,source,detail }),204,event);
  for (const props of [
    {event:"mm_entry_d7", source:"wk16", detail:"all"},
    {event:"mm_entry_lang",source:"wk1",detail:"en-US"},
    {event:"mm_language_step",source:"ja",detail:"end_reached"},
    {event:"mm_rating",detail:"submitted"}, {event:"mm_entry",source:"wk2",detail:"why",age:"d1"},
    {event:"mm_qualified_paid",detail:"free",plan:"yearly"}, {event:"mm_today_depth",detail:0.67},
    {event:"mm_qualified_tap",detail:"why",source:"ja"}, {event:"mm_active_day",source:"wk5"},
    {event:"mm_session_started",source:"ko"},
  ]) assert.equal(await status(props),400);
});

test("Exit choices, link channels and placements permit only their own unlinked groups", async () => {
  const redis=stub();
  const base={...row,age:"unknown",plan:"none",source:"none",event:"mm_paywall_feedback",detail:"feedback_shown"};
  const check=async props=>(await ingestAppMetrics(payload({...entry,rows:[{...base,...props}]}),{redis,env,now})).status;
  for(const detail of ["shown","price","value","later","subscription","partner","technical","skipped"])
    assert.equal(await check({detail:"feedback_"+detail}),204);
  const arm={event:"mm_moves_variant",source:"moves_a",detail:"exposed"};
  const channel={event:"mm_channel_step",source:"channel_tiktok",detail:"opened"};
  for(const data of [arm,channel,{...arm,source:"moves_b",detail:"paid"},{...channel,detail:"free"}])
    assert.equal(await check(data),204);
  for(const data of [{age:"d0"},{source:"settings"},{plan:"yearly"},{note:"text"},{detail:"feedback_unknown"},
    {event:"mm_active_day"},{...channel,source:"channel_user"},{...channel,detail:"exposed"},
    {...arm,source:"channel_search"},{...arm,detail:"feedback_technical"},{...arm,plan:"monthly"}])
    assert.equal(await check(data),400);
});

const uniqueRow = (event='mm_unique_active', source='r5_day', detail='tier_free') =>
  ({event,source,detail,plan:'none',age:'unknown',n:1});
const dated = { ...entry, v:2, day:'2026-12-18', rows:[uniqueRow()] };

test('R5 delayed uploads use the UTC activity date, but rate limits and deduplication follow receipt',async()=>{
  const redis=stub();
  for(const packet of [dated,{...dated,day:'2026-12-19'},entry]){
    assert.equal((await ingestAppMetrics(payload(packet),{redis,env,now})).status,204);
  }
  const [yesterday,today,old]=redis.writes;
  assert.ok(yesterday.keys[0].endsWith('day:2026-12-18'));
  assert.ok(today.keys[0].endsWith('day:2026-12-19'));
  assert.deepEqual(yesterday.keys.slice(1),today.keys.slice(1));
  assert.deepEqual(today.keys,old.keys);
  assert.equal(today.args[0]-yesterday.args[0],86400);
  assert.equal(yesterday.args[0],Date.parse('2026-12-18')/1000+90*86400);
  assert.ok(yesterday.script.includes('172800'));
  assert.equal(yesterday.args[4],'android|5.1.1|311|mm_unique_active|r5_day|none|unknown|tier_free');
  assert.equal(yesterday.args[5],1);
});

test('R5 ingress never accepts arbitrary dates, identifiers, mixed types, duplicate or incompatible increments',async()=>{
  const redis=stub(), q=uniqueRow();
  for(const data of [
    {...dated,day:undefined}, {...dated,day:'2026-12-20'}, {...dated,day:'2026-12-17'},
    {...dated,day:['2026-12-18']}, {...dated,day:'2026-12-18T13:45:00Z'}, {...dated,install:'x'},
    {...dated,v:1}, {...dated,v:3}, {...dated,rows:[row]}, {...dated,rows:[q,row]},
    {...entry,rows:[q]}, {...entry,day:dated.day}, {...entry,rows:[{...row,detail:'tier_test'}]},
    {...entry,rows:[{...row,source:'r5_week'}]}, {...dated,rows:[q,q]},
    {...dated,rows:[q,{...q,event:'mm_unique_move',detail:'tier_trial'}]},
    {...dated,rows:[uniqueRow('mm_unique_new'),uniqueRow('mm_unique_returning')]},
    {...dated,rows:[uniqueRow('mm_unique_installed'),uniqueRow('mm_unique_install_unknown')]},
    ...[{n:2},{n:0},{n:1.1},{user:'x'},{plan:'monthly'},{age:'d0'},{detail:'premium'},
      {source:'today'},{detail:'tier_other'},{event:'mm_unique_unapproved'}].map(
        patch=>({...dated,rows:[{...q,...patch}]})),
  ]) assert.equal((await ingestAppMetrics(payload(data),{redis,env,now})).status,400);
  assert.equal(redis.writes.length,0);
});

test('R5 all fixed features and tiers use identical, separate dimensions on ingress and readback',async()=>{
  const redis=stub();
  const names=['active','new','returning','installed','install_unknown','move','why','science','calendar',
    'notification','paywall','offer','upgraded'];
  const stored={};
  for(const detail of ['tier_free','tier_premium','tier_trial','tier_test','tier_unknown']){
    for(const source of ['r5_day','r5_week','r5_month']){
      for(const key of names){
        const packet={...dated,rows:[uniqueRow('mm_unique_'+key,source,detail)]};
        assert.equal((await ingestAppMetrics(payload(packet),{redis,env,now})).status,204);
        stored[redis.writes.at(-1).args[4]]=1;
      }
    }
  }
  redis.results.set(redis.writes[0].keys[0],stored);
  const response=await reportAppMetrics(report('?days=1&end=2026-12-18'),{redis,env,now});
  assert.equal(response.status,200);
  const data=await response.json();
  assert.equal(data.rows.length,195);
  assert.ok(data.rows.every(r=>r.date===dated.day && r.n===1 && Object.keys(r).length===10));
  stored[Object.keys(stored)[0]]=40001;
  assert.equal((await reportAppMetrics(report('?days=1&end=2026-12-18'),{redis,env,now})).status,503);
});

test("version checks, notices, later launches and review triggers have isolated bounded values", async () => {
  const redis = stub();
  const status = async (event, detail, overrides={}) => (await ingestAppMetrics(payload({
    ...entry, rows:[{event,detail,age:"unknown",source:"none",plan:"none",n:1,...overrides}],
  }), {redis,env,now})).status;
  const stages = {
    mm_update_check: "play_available play_current apple_available apple_current web_available web_current cache_available cache_current cache_veto fallback_available fallback_current unavailable incompatible offline required check_error",
    mm_update_notice: "queued shown reminder later dismiss store_tap store_open store_fail snoozed muted deferred required_tap required_open required_fail",
    mm_update_adoption: "after_store after_notice other",
    mm_rating_path: "why today_action today_idle",
  };
  for (const detail of ["settings","settings_open","settings_failed"]) {
    assert.equal(await status("mm_rating",detail),204);
    for (const overrides of [{source:"settings"},{age:"d1"},{plan:"monthly"},{url:"private-link"}])
      assert.equal(await status("mm_rating",detail,overrides),400);
    assert.equal(await status("mm_rating_path",detail),400);
    if (detail!=="settings") assert.equal(await status("mm_today_visible",detail),400);
  }
  for (const detail of ["settings_fail","settings_submitted","5 stars","review_why","upd_store_open"])
    assert.equal(await status("mm_rating",detail),400);
  for (const [event, group] of Object.entries(stages)) {
    for (const action of group.split(" ")) {
      const detail = (event === "mm_rating_path" ? "review_" : "upd_") + action;
      assert.equal(await status(event,detail),204,detail);
      assert.equal(await status("mm_today_visible",detail),400);
      assert.equal(await status(event,detail,{source:"risk"}),400);
      assert.equal(await status(event,detail,{plan:"yearly"}),400);
      assert.equal(await status(event,detail,{age:"d0"}),400);
    }
    for (const detail of ["submitted", "5.2.1", "user input", "none", "https://example.invalid"])
      assert.equal(await status(event,detail),400);
  }
});
