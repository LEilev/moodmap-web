#!/usr/bin/env node
// Local reporting only. Never import this script into the web app.
import { pathToFileURL } from "node:url";

const endpoint = "https://moodmap-app.com/api/app-metrics/report";
const DAY = 86_400_000;
const day = ms => new Date(ms).toISOString().slice(0, 10);
const buildPattern = /^(?:unknown|\d{1,10}(?:\.\d{1,10}){0,2})$/;
const eventPattern = /^mm_[a-z0-9_]{1,61}$/;
const help = [
  "Bruk  node scripts/report-app-usage.mjs [--days 7] [--end ÅÅÅÅ-MM-DD]",
  "      [--platform android|ios] [--build 167] [--all | --event mm_why_duration]",
  "Leser de siste 7 UTC-dagene som standard. Hele perioden må ligge innenfor de siste 90 dagene.",
  "--all viser alle registrerte tellere. --event gir dag, kilde, detalj, plan og installasjonsalder.",
  "Nøkkelen leses bare fra miljøvariabelen MM_METRICS_REPORT_TOKEN.",
].join("\n");

class ReportError extends Error {}
function requireValid(ok, message = "Uventet svar fra rapporttjenesten. Ingen delrapport vises.") {
  if (!ok) throw new ReportError(message);
}

function options(args, now) {
  const opts = Object.create(null);
  for (let i = 0; i < args.length; i++) {
    const name = args[i];
    requireValid(["--days", "--end", "--platform", "--build", "--all", "--event"].includes(name)
      && !(name in opts), help);
    opts[name] = name === "--all" ? true : args[++i];
    requireValid(opts[name], help);
  }
  const today = day(now);
  const end = opts["--end"] ?? today;
  const days = opts["--days"] ?? "7";
  const last = Date.parse(end + "T00:00:00Z");
  requireValid(/^\d{4}-\d{2}-\d{2}$/.test(end) && Number.isFinite(last) && day(last) === end
    && /^(?:[1-9]|[1-8]\d|90)$/.test(days), help);
  const first = last - (Number(days) - 1) * DAY;
  requireValid(end <= today && first >= Date.parse(today) - 89 * DAY, help);
  const platform = opts["--platform"], build = opts["--build"], event = opts["--event"];
  requireValid((!platform || ["android", "ios"].includes(platform))
    && (!build || (build.length <= 20 && buildPattern.test(build)))
    && (!event || (eventPattern.test(event) && !opts["--all"])), help);
  return { first, last, today, platform, build, event, all: opts["--all"] };
}

function validRow(row, first, last) {
  if (!row || typeof row !== "object" || Object.keys(row).length !== 10) return false;
  const { date, platform, version, build, event, source, plan, age, detail, n } = row;
  return [date, platform, version, build, event, source, plan, age, detail].every(s => typeof s === "string")
    && /^\d{4}-\d\d-\d\d$/.test(date) && date >= first && date <= last
    && Number.isFinite(Date.parse(date)) && day(Date.parse(date)) === date
    && ["android", "ios"].includes(platform) && /^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(version)
    && build.length <= 20 && buildPattern.test(build) && eventPattern.test(event)
    && ["none", "monthly", "yearly"].includes(plan)
    && [source, age, detail].every(s => /^[a-z0-9_]{1,48}$/.test(s))
    && Number.isSafeInteger(n) && n > 0 && n <= 40_000_000;
}

async function readWindow(first, last, token, request) {
  const days = (last - first) / DAY + 1;
  const url = endpoint + "?days=" + days + "&end=" + day(last);
  const response = await request(url, {
    method: "GET", headers: { Authorization: "Bearer " + token },
    redirect: "error", cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(20_000),
  });
  requireValid(!response.redirected && (!response.url || response.url === url));
  if (response.status === 413 && days > 1) {
    const midpoint = first + Math.floor(days / 2) * DAY;
    const before = await readWindow(first, midpoint - DAY, token, request);
    return before.concat(await readWindow(midpoint, last, token, request));
  }
  requireValid(response.status !== 401 && response.status !== 403, "Ingen tilgang. Kontroller rapportnøkkelen.");
  requireValid(response.status !== 413, "Én dag er for stor for rapporttjenesten.");
  requireValid(response.status === 200, "Rapporttjenesten kunne ikke levere hele perioden. Prøv igjen senere.");
  const data = await response.json();
  const from = day(first), to = day(last);
  requireValid(data?.v === 1 && Array.isArray(data.rows) && data.rows.length <= 9000
    && data.rows.every(row => validRow(row, from, to)));
  return data.rows;
}

function groupBy(rows, key) {
  const groups = Object.create(null);
  for (const row of rows) (groups[key(row)] ??= []).push(row);
  return groups;
}
const sum = rows => rows.reduce((n, row) => n + row.n, 0);
function breakdown(rows, fields) {
  const series = groupBy(rows, row => fields.map(k => row[k]).join("/"));
  return Object.keys(series).sort().map(key => key + " " + sum(series[key])).join(" · ");
}

function summary(rows, { first, last, today, platform, build, event, all }) {
  const lines = [
    "MoodMap  " + day(first) + " – " + day(last) + " UTC, mottaksdato" + (day(last) === today ? " (i dag er ufullstendig)" : ""),
    "Bare delte hendelser. Vi kan ikke telle unike brukere eller følge enkeltpersoner.",
    "Null betyr ingen registreringer. Dekningen avhenger av versjon og samtykke.",
    "Samme bygg kan inneholde testkjøp og ekte kjøp. Bekreft inntekt i butikken.",
  ];
  const selected = rows.filter(r => (!platform || platform === r.platform) && (!build || build === r.build)
    && (!event || event === r.event));
  if (!selected.length) lines.push("Ingen registrerte treff for dette utvalget.");
  const groups = groupBy(selected, r => [r.platform, r.version, r.build].join(" "));
  for (const key of Object.keys(groups).sort()) {
    const group = groups[key];
    const { platform, version, build } = group[0];
    lines.push("", (platform === "ios" ? "iOS" : "Android") + " " + version + " · bygg " + build + " · registrert " + sum(group));
    if (event) {
      lines.push(event + "  (mottatt UTC / kilde / detalj / plan / installasjonsalder)");
      for (const date of [...new Set(group.map(r => r.date))].sort()) {
        lines.push("  " + breakdown(group.filter(r => r.date === date), ["date", "source", "detail", "plan", "age"]));
      }
      continue;
    }
    const events = groupBy(group, row => row.event);
    const n = (name, detail) => sum((events["mm_" + name] || []).filter(r => !detail || r.detail === detail));
    const by = (label, name, fields = ["source", "detail"]) => {
      const items = events["mm_" + name];
      if (items) lines.push("  " + label + "  " + breakdown(items, fields));
    };
    lines.push(
      `  Deling slått på ${n("analytics_enabled")} · onboarding fullført ${n("onboarding_completed")} · aktive bruksdager ${n("active_day")}`,
      `  Henting av abonnementer, også automatisk  OK ${n("paywall_offerings_loaded")} · feil ${n("paywall_offerings_failed")}`,
      `  Kjøpsskjerm  vist ${n("paywall_screen_viewed")} · pris lastet ${n("paywall_pricing_loaded")} · prisfeil ${n("paywall_pricing_failed")} · lukket uten pris ${n("paywall_exit_stage","no_price")}`,
      `  Kjøpsknapp  synlig ${n("paywall_cta_visible")} · trykk ${n("paywall_cta_tapped")} · kjøp startet ${n("purchase_started")} · meldt fullført ${n("purchase_succeeded")}`,
    );
    by("Deling fra", "analytics_enabled", ["source"]);
    by("Retur etter samtykke", "optin_day", ["detail"]);
    by("Hentefeil", "paywall_offerings_failed");
    by("Prisutfall per visning", "paywall_price_result");
    by("Ved lukking", "paywall_exit_stage");
    by("Meldt fullført", "purchase_succeeded", ["source", "plan"]);
    if (Object.keys(events).some(e => e.startsWith("mm_why_"))) {
      lines.push(`  WHY  vist ${n("why_visible")} · rullet ${n("why_scrolled")} · slutten vist ${n("why_end_reached")} · lukket ${n("why_closed")}`);
      by("WHY, tidsintervall", "why_duration");
    } else lines.push("  Ingen detaljerte WHY-tellinger i dette utvalget.");
    by("Funksjon nådd første gang etter samtykke", "feature_reached", ["detail"]);
    by("Gjentatte trykk innen ett sekund", "repeat_tap");
    if (all) {
      lines.push("  Alle registrerte tellere");
      for (const name of Object.keys(events).sort()) lines.push("    " + name + "  " + sum(events[name]));
    }
  }
  return lines.join("\n");
}

// Dependency injection keeps tests offline. The CLI uses only the environment for credentials.
export async function run(args, env, request, now = Date.now()) {
  if (args.length === 1 && args[0] === "--help") return help;
  const opts = options(args, now);
  const token = env.MM_METRICS_REPORT_TOKEN;
  requireValid(typeof token === "string" && /^[A-Za-z0-9._~+/=-]{32,256}$/.test(token),
    "Sett MM_METRICS_REPORT_TOKEN i miljøet før du kjører rapporten.");
  try {
    const rows = await readWindow(opts.first, opts.last, token, request);
    const result = summary(rows, opts);
    requireValid(!result.includes(token));
    return result;
  } catch (error) {
    if (error instanceof ReportError) throw error;
    throw new ReportError("Kunne ikke lese rapporten. Kontroller forbindelsen og prøv igjen.");
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    console.log(await run(process.argv.slice(2), process.env, fetch));
  } catch (error) {
    console.error(error instanceof ReportError ? error.message : "Rapporten kunne ikke vises.");
    process.exitCode = 1;
  }
}
