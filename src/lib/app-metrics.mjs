// Public, untrusted usage counts. These are never proof of payment or entitlement.
// Keep the mobile schema and server allowlist identical. No free-form properties.
import { createHash, timingSafeEqual } from "node:crypto";
import schema from "./app-metrics-schema.json" with { type: "json" };

const DAY = 86400000;
const MAX_BODY = 20 * 1024;
const MAX_REPORT = 9000;
const BATCH_ROWS = 40;
const PER_ROW = 50;
const DAY_LIMIT = 20000;
const FIELD_LIMIT = 2500;
const RATE_LIMIT = 240;
const PREFIX = "mm:{metrics-v1}:";
const dimensions = ["event", "source", "plan", "age", "detail"];
const allowed = dimensions.map((name) => new Set(schema[name]));
const rowFields = [...dimensions, "n"];
const envelope = ["v", "batch", "platform", "version", "build", "rows"];
const json = /^application\/json(?:\s*;\s*charset=(?:utf-8|"utf-8"))?$/i;

function reply(status, body, headers = {}) {
  const options = { status, headers: {
    "Cache-Control": "private, no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
    "Referrer-Policy": "no-referrer",
    ...headers,
  } };
  return body === undefined ? new Response(null, options) : Response.json(body, options);
}

function configured(redis, env) {
  return redis && env.MM_METRICS_ENABLED === "1" &&
    /^[A-Za-z0-9._~+/=-]{32,256}$/.test(env.MM_METRICS_REPORT_TOKEN ?? "");
}

function exactKeys(value, keys) {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every((k) => Object.hasOwn(value, k));
}

function validBuild(platform, version, build) {
  return (platform === "android" || platform === "ios") &&
    typeof version === "string" && /^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(version) &&
    typeof build === "string" && build.length <= 20 &&
    (build === "unknown" || /^\d{1,10}(?:\.\d{1,10}){0,2}$/.test(build));
}

// New diagnostics have a fixed shape. A code valid for an unrelated
// counter cannot be used to pass extra dimensions through these rows.
const delays = ["less_250ms", "less_1s", "less_3s", "less_10s", "less_30s", "longer"];
const discovery = ["none", "tabs", "any_move", "free", "why_button", "why", "end_reached"];
const parts = ["free", "premium", "locked", "tabs", "why", "shortcut"];
const diagnosticDetails = {
  mm_move_window: ["none"], mm_move_visible: parts, mm_move_reach: [...parts, "any_move"],
  mm_move_delay: delays.slice(2), mm_move_action: ["locked", "tabs", "why", "shortcut"],
  mm_move_shortcut_tapped: ["none"], mm_move_shortcut_landed: delays.slice(0, 4), mm_move_how_tapped: ["none"],
  mm_paywall_scroll_started: ["none"], mm_paywall_scroll_bottom: ["none"], mm_paywall_plan_reselected: ["none"],
  mm_paywall_price_notice: ["single", "refreshing"], mm_paywall_confirmation_action: ["confirm", "close_button", "system_back"],
  mm_paywall_prior_use: discovery, mm_tap_prior_use: discovery,
  mm_paywall_plan_switch: ["monthly_to_yearly", "yearly_to_monthly"],
  mm_purchase_environment: ["sandbox", "production", "unknown"],
  mm_paywall_decision: ["no_price", "closed_loading", "price_only", "ready_unseen", "seen_no_tap", "blocked",
    "tapped", "pending", "cancelled", "failed", "completed_no_access", "success", "access_confirmed"],
  mm_paywall_no_tap_context: ["switched", "expanded", "legal", "restore", "retry", "checked", "scrolled", "none"],
  mm_paywall_cta_delay: delays, mm_paywall_cta_exit_delay: delays,
};

// Fixed R3 vocabulary. "wk" is a rotating seven-day group, never an ID.
// Sixteen slots exceed the server's 90-day retention plus upload lag for
// any single milestone; the report reconstructs the start from day offset.
const weekSlots = Array.from({length:16},(_,i)=>'wk'+i);
const appLanguages = ['en','no','de','pt-BR','es-419','fr','it','pl','ja','ko','zh-Hant','zh-Hans','nl','sv','da','unknown'];
const entryParts = ['all','any_move','free','why','multi'];
const offerLevels = ['none','tabs','any_move','free','why_button','why','end_reached'];
const latency = ['less_250ms','less_1s','less_3s','less_10s','less_30s','longer'];
const group = [weekSlots,entryParts];
const single = details => [['none'],details];
const channels = ['channel_web','channel_tiktok','channel_instagram','channel_youtube','channel_search','channel_other'];
const placements = ['moves_a','moves_b'];
const answers = ['feedback_shown','feedback_skipped','feedback_price','feedback_value','feedback_later',
  'feedback_subscription','feedback_partner','feedback_technical'];
const steps = ['free','why','ready','tap','paid'];
const decisionDimensions = {
  mm_paywall_feedback:single(answers),
  mm_channel_step:[channels,['opened',...steps]],
  mm_moves_variant:[placements,['exposed',...steps]],
};
const releaseDimensions = {
  mm_update_check:single([
    'upd_play_available','upd_play_current','upd_apple_available','upd_apple_current',
    'upd_web_available','upd_web_current','upd_cache_available','upd_cache_current',
    'upd_cache_veto','upd_fallback_available','upd_fallback_current','upd_unavailable',
    'upd_incompatible','upd_offline','upd_required','upd_check_error',
  ]),
  mm_update_notice:single([
    'upd_queued','upd_shown','upd_reminder','upd_later',
    'upd_dismiss','upd_store_tap','upd_store_open','upd_store_fail',
    'upd_snoozed','upd_muted','upd_deferred','upd_required_tap',
    'upd_required_open','upd_required_fail',
  ]),
  mm_update_adoption:single([
    'upd_after_store','upd_after_notice','upd_other',
  ]),
  mm_rating_path:single([
    'review_why','review_today_action','review_today_idle',
  ]),
};
const releaseDetails = new Set(Object.values(releaseDimensions).flatMap(pair => pair[1]));
const ratingLinkOutcomes = ['settings_open','settings_failed'];
const ratingLink = ['settings',...ratingLinkOutcomes];
const r3Dimensions = {
  ...releaseDimensions,
  ...decisionDimensions,
  mm_entry:group, mm_entry_d1:group, mm_entry_d3:group, mm_entry_d7:group, mm_entry_d30:group,
  mm_entry_lang:[weekSlots,appLanguages], mm_entry_lang_d7:[weekSlots,appLanguages],
  mm_language_step:[appLanguages,['setup','free','why','ready','tap','paid']],
  mm_qualified_offer:single(offerLevels), mm_qualified_tap:single(offerLevels), mm_qualified_paid:single(offerLevels),
  mm_today_window:single(['none']),
  mm_today_part_visible:single(['capacity','hormones','biology','deeper','brief','risk','deck','hormones_lock','brief_lock','risk_lock']),
  mm_today_depth:single(['p25','p50','p75','p100','no_scroll']),
  mm_notification_use:single(['opened','quick_exit','free','why','multi','same_day','next_day']),
  mm_notification_purchase:single(['ready','tap','paid']),
  mm_quality:single(['localized_load','content_load','settings_save','reminder_save','notification_route','why_open','why_no_layout']),
  mm_rating:single(['eligible','requested','unavailable','error','returned',...ratingLink]),
  mm_start_to_today:single(latency), mm_grant_to_today:single(latency), mm_activation_delay:single([...latency,'active_on_return']),
};
const restrictedSources = new Set([...weekSlots,...appLanguages,...channels,...placements]);
// Period, tier and activity date belong exclusively to the opt-in R5 channel.
const uniqueEvents = new Set(schema.event.filter(name => name.startsWith('mm_unique_')));
const periods = new Set(['r5_day','r5_week','r5_month']);
const tiers = new Set(['tier_free','tier_premium','tier_trial','tier_test','tier_unknown']);
function r3Shape(event,source,plan,age,detail) {
  if (event !== 'mm_rating' && ratingLinkOutcomes.includes(detail)) return false;
  if (releaseDetails.has(detail) && !Object.hasOwn(releaseDimensions,event)) return false;
  if (uniqueEvents.has(event)) return periods.has(source) && tiers.has(detail) && plan==='none' && age==='unknown';
  if (periods.has(source) || tiers.has(detail)) return false;
  if (!Object.hasOwn(decisionDimensions,event) && (answers.includes(detail) || detail==='exposed')) return false;
  if (!Object.hasOwn(r3Dimensions,event)) return !restrictedSources.has(source);
  const [origins,details] = r3Dimensions[event];
  return plan === 'none' && age === 'unknown' && origins.includes(source) && details.includes(detail);
}

function validDimensions(values) {
  if (values.length !== dimensions.length || !values.every((value, i) =>
    typeof value === "string" && !value.includes("|") && allowed[i].has(value))) return false;
  const [event, source, plan, age, detail] = values;
  if (!r3Shape(event,source,plan,age,detail)) return false;
  if (Object.hasOwn(diagnosticDetails, event)) {
    if (!diagnosticDetails[event].includes(detail)) return false;
    if (event.startsWith("mm_move_")) {
      if (age !== "unknown" || plan !== "none") return false;
      if (event === "mm_move_visible") return ["plan", "read", "bond", "self"].includes(source);
      return source === (event === "mm_move_how_tapped" ? "deck" : "today");
    }
    if (event === "mm_paywall_plan_switch") return detail.endsWith("_to_" + plan);
  }
  const optin = (source === "onboarding" || source === "settings") && plan === "none" && age === "unknown";
  if (event === "mm_optin_day") return optin && ["d1", "d3", "d7", "d30"].includes(detail);
  if (event === "mm_early_funnel") return optin && source === "onboarding" &&
    ["today", "offer", "prices", "cta_visible", "tap", "dispatch", "cancelled", "failed", "blocked", "unlock"].includes(detail);
  if (event === "mm_analytics_enabled" && detail === "d0") return optin;
  return true;
}

// A dated packet cannot carry existing receipt-day counters. An R5 phone
// contributes at most one count per event and period in a packet.
function counters(batch, now) {
  const dated = batch?.v === 2;
  if (dated && (typeof batch.day !== 'string' ||
      (batch.day !== utcDate(now) && batch.day !== utcDate(now - DAY)))) return null;
  if (!exactKeys(batch, dated ? [...envelope, "day"] : envelope) || (!dated && batch.v !== 1) ||
      typeof batch.batch !== "string" || !/^[a-f0-9]{32}$/.test(batch.batch) ||
      !validBuild(batch.platform, batch.version, batch.build) ||
      !Array.isArray(batch.rows) || batch.rows.length < 1 || batch.rows.length > BATCH_ROWS) return null;
  const fields = new Map();
  const seen = new Set();
  const groups = new Map();
  for (const row of batch.rows) {
    if (!exactKeys(row, rowFields) || !Number.isInteger(row.n) || row.n < 1 || row.n > PER_ROW) return null;
    const values = dimensions.map((key) => row[key]);
    if (!validDimensions(values) || uniqueEvents.has(row.event) !== dated) return null;
    if (dated) {
      const key = row.event + '|' + row.source;
      if (row.n !== 1 || seen.has(key) ||
          (groups.has(row.source) && groups.get(row.source) !== row.detail)) return null;
      if (['mm_unique_new','mm_unique_returning'].includes(row.event) &&
          seen.has((row.event==='mm_unique_new'?'mm_unique_returning':'mm_unique_new')+'|'+row.source)) return null;
      if (['mm_unique_installed','mm_unique_install_unknown'].includes(row.event) &&
          seen.has((row.event==='mm_unique_installed'?'mm_unique_install_unknown':'mm_unique_installed')+'|'+row.source)) return null;
      groups.set(row.source, row.detail);
      seen.add(key);
    }
    const field = [batch.platform, batch.version, batch.build, ...values].join("|");
    // Split client counters can share a cell. Forty rows of 50 permit at most 2,000.
    fields.set(field, (fields.get(field) || 0) + row.n);
  }
  return Array.from(fields).flat();
}

// Enforce the byte cap on the actual stream even without Content-Length.
async function readBatch(request) {
  if (!request.body) throw new Error();
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY) {
        void reader.cancel().catch(() => {});
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return { value: JSON.parse(text + decoder.decode()) };
  } finally {
    reader.releaseLock();
  }
}

// One write operation, including deduplication across UTC midnight. No IP,
// device key or ID is used for rate limits. Only accepted batches create keys.
// The short-lived dedupe key contains a digest of a random per-submission nonce.
// All keys share a cluster hash tag. Field names are unique within a batch.
const record = `
if redis.call("EXISTS", KEYS[2]) == 1 then return 0 end
if tonumber(redis.call("GET", KEYS[3]) or "0") >= tonumber(ARGV[2]) then return -1 end
if tonumber(redis.call("GET", KEYS[4]) or "0") >= tonumber(ARGV[3]) then return -2 end
local fields = redis.call("HLEN", KEYS[1])
if fields + (#ARGV - 4) / 2 > tonumber(ARGV[4]) then
  for i = 5, #ARGV, 2 do
    if redis.call("HEXISTS", KEYS[1], ARGV[i]) == 0 then fields = fields + 1 end
  end
  if fields > tonumber(ARGV[4]) then return -2 end
end
for i = 5, #ARGV, 2 do redis.call("HINCRBY", KEYS[1], ARGV[i], ARGV[i+1]) end
redis.call("EXPIREAT", KEYS[1], ARGV[1])
redis.call("SET", KEYS[2], "1", "EX", 172800)
if redis.call("INCR", KEYS[3]) == 1 then redis.call("EXPIRE", KEYS[3], 120) end
if redis.call("INCR", KEYS[4]) == 1 then redis.call("EXPIRE", KEYS[4], 86400) end
return 1
`;

const utcDate = (ms) => new Date(ms).toISOString().slice(0, 10);
const dayKey = (date) => PREFIX + "day:" + date;

export async function ingestAppMetrics(request, { redis, env, now = Date.now() }) {
  if (!configured(redis, env)) return reply(503);
  if (new URL(request.url).search) return reply(400);
  if (!json.test(request.headers.get("content-type") ?? "") ||
      !/^identity$/i.test(request.headers.get("content-encoding") || "identity")) return reply(415);
  const size = request.headers.get("content-length");
  if (size !== null && (!/^\d+$/.test(size) || Number(size) > MAX_BODY)) return reply(413);
  let body;
  try {
    body = await readBatch(request);
  } catch {
    return reply(400);
  }
  if (!body) return reply(413);
  const fields = counters(body.value, now);
  if (!fields) return reply(400);

  const date = utcDate(now);
  const start = Math.floor(now / DAY) * DAY;
  const bucket = body.value.v === 2 ? body.value.day : date;
  // Usage retention follows activity UTC midnight. Quotas follow receipt time.
  const bucketStart = bucket === date ? start : start - DAY;
  const digest = createHash("sha256").update(body.value.batch).digest("hex");
  const keys = [
    dayKey(bucket), PREFIX + "once:" + digest,
    PREFIX + "minute:" + Math.floor(now / 60000), PREFIX + "volume:" + date,
  ];
  try {
    const status = await redis.eval(record, keys, [
      (bucketStart + 90 * DAY) / 1000, RATE_LIMIT, DAY_LIMIT, FIELD_LIMIT, ...fields,
    ]);
    if (status === 1 || status === 0) return reply(204);
    if (status === -1 || status === -2) {
      const wait = status === -1 ? 60 : Math.ceil((start + DAY - now) / 1000);
      return reply(429, undefined, { "Retry-After": String(wait) });
    }
  } catch { /* No request, error details or raw Redis URLs in logs. */ }
  return reply(503);
}

function reportDays(query, now) {
  for (const key of query.keys()) {
    if ((key !== "days" && key !== "end") || query.getAll(key).length !== 1) return null;
  }
  const span = query.get("days") ?? "28";
  const date = query.get("end") ?? utcDate(now);
  if (!/^(?:[1-9]|[1-8]\d|90)$/.test(span) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const end = Date.parse(date + "T00:00:00Z");
  const first = end - (Number(span) - 1) * DAY;
  if (!Number.isFinite(end) || utcDate(end) !== date || end > now ||
      first < (Math.floor(now / DAY) - 89) * DAY) return null;
  return Array.from({ length: Number(span) }, (_, i) => utcDate(first + i * DAY));
}

function authorized(request, expected) {
  const bearer = request.headers.get("authorization") ?? "";
  if (!/^Bearer [A-Za-z0-9._~+/=-]{32,256}$/i.test(bearer)) return false;
  const given = Buffer.from(bearer.slice(7));
  const secret = Buffer.from(expected);
  return given.length === secret.length && timingSafeEqual(given, secret);
}

export async function reportAppMetrics(request, { redis, env, now = Date.now() }) {
  if (!configured(redis, env)) return reply(503);
  if (!authorized(request, env.MM_METRICS_REPORT_TOKEN)) {
    return reply(401, undefined, { "WWW-Authenticate": "Bearer" });
  }
  const dates = reportDays(new URL(request.url).searchParams, now);
  if (!dates) return reply(400);
  const rows = [];
  try {
    for (let i = 0; i < dates.length; i += 8) {
      const group = dates.slice(i, i + 8);
      const pipeline = redis.pipeline();
      for (const date of group) pipeline.hgetall(dayKey(date));
      const result = await pipeline.exec();
      if (!Array.isArray(result) || result.length !== group.length) return reply(503);
      for (const [index, hash] of result.entries()) {
        if (hash === null) continue;
        if (typeof hash !== "object" || Array.isArray(hash)) return reply(503);
        for (const [field, n] of Object.entries(hash)) {
          const [platform, version, build, ...values] = field.split("|");
          if (!validBuild(platform, version, build) || !validDimensions(values) ||
              !Number.isSafeInteger(n) || n < 1 || n > DAY_LIMIT * (uniqueEvents.has(values[0]) ? 2 : BATCH_ROWS * PER_ROW)) return reply(503);
          if (rows.length >= MAX_REPORT) return reply(413, { error: "shorten_window" });
          const [event, source, plan, age, detail] = values;
          rows.push({ date: group[index], platform, version, build, event, source, plan, age, detail, n });
        }
      }
    }
  } catch {
    return reply(503);
  }
  return reply(200, { v: 1, rows });
}
