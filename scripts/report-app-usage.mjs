#!/usr/bin/env node
// Local reporting only. Never import this script into the web app.
import { pathToFileURL } from "node:url";
import { dashboard, monthlyCsv, feedbackLabels, releaseSignals } from "./usage-dashboard.mjs";
import { isUnique, uniqueSummary, validUniqueShape } from "./unique-usage.mjs";

const endpoint = "https://moodmap-app.com/api/app-metrics/report";
const DAY = 86_400_000;
const day = ms => new Date(ms).toISOString().slice(0, 10);
const buildPattern = /^(?:unknown|\d{1,10}(?:\.\d{1,10}){0,2})$/;
const eventPattern = /^mm_[a-z0-9_]{1,61}$/;
const help = [
  "Bruk  node scripts/report-app-usage.mjs [--days 7] [--end ÅÅÅÅ-MM-DD]",
  "      [--platform android|ios] [--build 167] [--all | --event mm_why_duration | --dashboard | --monthly]",
  "Leser de siste 7 UTC-dagene som standard. Hele perioden må ligge innenfor de siste 90 dagene.",
  "--all viser alle registrerte tellere. --event gir dag, kilde, detalj, plan og installasjonsalder.",
  "Prøv --event mm_move_reach for synlighet eller --event mm_paywall_decision for utfallet ved lukking.",
  "--event mm_paywall_prior_use viser hva som var registrert før tilbudet åpnet.",
  "Bruk --days 60 uten --build for retur fordelt på tidlig produktbruk og appspråk.",
  "--dashboard lager en privat HTML-rapport for 60 dager som standard. Lagre den utenfor nettstedet.",
  "R5 viser aktive installasjoner per UTC-døgn, mandagsuke og kalendermåned på tvers av bygg.",
  "Velg --event mm_unique_active for å se dagsbidragene til de tre periodene.",
  "CMD  node scripts/report-app-usage.mjs --dashboard > \"%USERPROFILE%\\Downloads\\MoodMap.html\"",
  "--monthly eksporterer bare summer for hele UTC-måneder fra inntil 90 dager. Bruk > for en lokal CSV.",
  "En tom celle betyr at datagrunnlaget mangler. Retur følger startmåned og alle bygg per plattform.",
  "Nøkkelen leses bare fra miljøvariabelen MM_METRICS_REPORT_TOKEN.",
].join("\n");

class ReportError extends Error {}
function requireValid(ok, message = "Uventet svar fra rapporttjenesten. Ingen delrapport vises.") {
  if (!ok) throw new ReportError(message);
}

function options(args, now) {
  const opts = Object.create(null);
  const flags = ["--all", "--dashboard", "--monthly"];
  for (let i = 0; i < args.length; i++) {
    const name = args[i];
    requireValid(["--days", "--end", "--platform", "--build", "--event", ...flags].includes(name)
      && !(name in opts), help);
    opts[name] = flags.includes(name) ? true : args[++i];
    requireValid(opts[name], help);
  }
  requireValid([...flags, "--event"].filter(key => opts[key]).length <= 1, help);
  const today = day(now);
  const end = opts["--end"] ?? today;
  const days = opts["--days"] ?? (opts["--monthly"] ? "90" : opts["--dashboard"] ? "60" : "7");
  const last = Date.parse(end + "T00:00:00Z");
  requireValid(/^\d{4}-\d{2}-\d{2}$/.test(end) && Number.isFinite(last) && day(last) === end
    && /^(?:[1-9]|[1-8]\d|90)$/.test(days), help);
  const first = last - (Number(days) - 1) * DAY;
  requireValid(end <= today && first >= Date.parse(today) - 89 * DAY, help);
  const platform = opts["--platform"], build = opts["--build"], event = opts["--event"];
  requireValid((!platform || ["android", "ios"].includes(platform))
    && (!build || (build.length <= 20 && buildPattern.test(build)))
    && (!event || (eventPattern.test(event) && !opts["--all"])), help);
  return { first, last, today, platform, build, event, all: opts["--all"], html: opts["--dashboard"], monthly: opts["--monthly"] };
}

// Four supported BCP 47 locale strings contain punctuation/capital letters.
// Only the corresponding R3 language dimensions allow those strings.
const taggedLanguages = new Set(["pt-BR", "es-419", "zh-Hant", "zh-Hans"]);
const plainCode = value => /^[a-z0-9_]{1,48}$/.test(value);
function validRow(row, first, last) {
  if (!row || typeof row !== "object" || Object.keys(row).length !== 10) return false;
  const { date, platform, version, build, event, source, plan, age, detail, n } = row;
  return [date, platform, version, build, event, source, plan, age, detail].every(s => typeof s === "string")
    && /^\d{4}-\d\d-\d\d$/.test(date) && date >= first && date <= last
    && Number.isFinite(Date.parse(date)) && day(Date.parse(date)) === date
    && ["android", "ios"].includes(platform) && /^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(version)
    && build.length <= 20 && buildPattern.test(build) && eventPattern.test(event)
    && ["none", "monthly", "yearly"].includes(plan)
    && plainCode(age)
    && (plainCode(source) || (event === "mm_language_step" && taggedLanguages.has(source)))
    && (plainCode(detail) || (["mm_entry_lang", "mm_entry_lang_d7"].includes(event) && taggedLanguages.has(detail)))
    && validUniqueShape(row)
    && Number.isSafeInteger(n) && n > 0 && n <= (isUnique(row) ? 40_000 : 40_000_000);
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

// Each result comes from a single counter. Never reconstruct a session from daily totals.
function outcomes(items, labels) {
  const groups = groupBy(items, r => r.detail);
  const known = Object.keys(labels).filter(k => groups[k]);
  const other = Object.keys(groups).filter(k => !Object.hasOwn(labels, k)).sort();
  return [...known, ...other].map(k => (Object.hasOwn(labels, k) ? labels[k] : k) + " " + sum(groups[k])).join(" · ");
}

const exitStages = {
  no_price: "uten pris", price_only: "pris uten klar knapp",
  ready_unseen: "knapp klar uten registrert visning",
  seen_no_tap: "knapp synlig uten trykk", tapped: "knapp trykket",
};
const decisions = {
  closed_loading: "under prislasting", ...exitStages, blocked: "blokkert",
  pending: "avventer", cancelled: "avbrutt", failed: "feil",
  completed_no_access: "fullført uten tilgang", success: "meldt fullført", access_confirmed: "tilgang bekreftet",
};
const beforeExit = {
  switched: "byttet abonnement", expanded: "åpnet fordeler", legal: "trykket på vilkår eller personvern",
  restore: "ba om gjenoppretting", retry: "prøvde på nytt", checked: "sjekket tilgang",
  scrolled: "rullet", none: "ingen av disse handlingene",
};
const timings = {
  less_250ms: "<250 ms", less_1s: "250–999 ms", less_3s: "1–<3 s",
  less_10s: "3–<10 s", less_30s: "10–<30 s", longer: "≥30 s",
};
const moveParts = {
  free: "gratis", premium: "Premium", locked: "låst", why: "WHY-knapp", tabs: "faner", shortcut: "snarvei",
};
const priorUse = {
  end_reached: "slutten av WHY", why: "WHY vist", why_button: "WHY-knapp",
  free: "gratis grep", any_move: "annet grep", tabs: "faner", none: "ingen slik måling",
};

function moveSummary(lines, events, by, all) {
  // A jump can be accepted before a visibility measurement. Only the phone
  // can tell whether the free Move qualified in that same observation window.
  if (events.mm_move_shortcut_tapped || events.mm_move_shortcut_landed) {
    const taps = sum(events.mm_move_shortcut_tapped ?? []);
    const shown = sum(events.mm_move_shortcut_landed ?? []);
    lines.push(`  Snarvei til Dagens grep  godkjente trykk ${taps} · gratis grep synlig innen 10 s etter trykk ${shown}`);
    if (all && shown) lines.push("    Tid fra snarveitrykk til registrert visning  " + outcomes(events.mm_move_shortcut_landed, timings));
  }
  if (events.mm_move_how_tapped) lines.push("  Trykk på HOW  " + sum(events.mm_move_how_tapped));
  const reach = events.mm_move_reach ?? [];
  const visible = events.mm_move_visible ?? [];
  const actions = events.mm_move_action ?? [];
  if (!(events.mm_move_window || reach.length || visible.length || actions.length || events.mm_move_delay)) return;
  const windows = sum(events.mm_move_window ?? []);
  const any = sum(reach.filter(row => row.detail === "any_move"));
  lines.push(`  Dagens grep  målbare perioder på Today ${windows} · perioder med synlig grep ${any}`);
  const perPart = reach.filter(row => row.detail !== "any_move");
  if (perPart.length) lines.push("    Perioder med synlig innhold  " + outcomes(perPart, moveParts));
  const taps = ["locked", "why", "tabs", "shortcut"].filter(k => [...reach, ...actions].some(r => r.detail === k));
  if (taps.length) {
    const counts = taps.map(k => moveParts[k] + " " + sum(actions.filter(r => r.detail === k)));
    lines.push("    Perioder med trykk etter visning av samme type  " + counts.join(" · "));
  }
  if (visible.length) lines.push("    Enkeltvisninger  " + outcomes(visible, moveParts));
  if (events.mm_move_delay) lines.push("    Tid til første synlige grep  " + outcomes(events.mm_move_delay, timings));
  if (all) by("Enkeltvisninger per kategori", "move_visible");
}

function purchaseSummary(lines, events, n, by, all) {
  const describe = (key, label, names) => {
    if (events[key]) lines.push("  " + label + "  " + outcomes(events[key], names));
  };
  if (events.mm_paywall_prior_use || events.mm_tap_prior_use) {
    lines.push("  Før tilbudet åpnet · høyeste registrerte nivå siden samtykket");
    describe("mm_paywall_prior_use", "  Tilbudsvisninger", priorUse);
    describe("mm_tap_prior_use", "  Første kjøpstrykk per visning", priorUse);
    if (all) {
      by("  Visninger per kilde og plan", "paywall_prior_use", ["source", "plan", "detail"]);
      by("  Trykk per kilde og plan", "tap_prior_use", ["source", "plan", "detail"]);
    }
  }
  // The same build can contain both consent scopes. These counters overlap.
  if (events.mm_paywall_decision) {
    describe("mm_paywall_decision", "Utvidet deling · kjent utfall ved lukking", decisions);
    if (all) by("Utfall per kilde og plan", "paywall_decision", ["source", "plan", "detail"]);
  }
  describe("mm_paywall_feedback", "Frivillig svar ved lukking", feedbackLabels);
  by("Godkjente kanaler", "channel_step");
  by("Moves-varianter", "moves_variant");
  describe("mm_paywall_exit_stage", "Trinn ved lukking", exitStages);
  if (all) by("Trinn ved lukking per kilde", "paywall_exit_stage");
  describe("mm_paywall_no_tap_context", "Siste registrerte handling ved synlig knapp uten trykk", beforeExit);
  describe("mm_paywall_cta_delay", "Fra synlig kjøpsknapp til første trykk", timings);
  describe("mm_paywall_cta_exit_delay", "Fra synlig kjøpsknapp til lukking uten trykk", timings);
  describe("mm_paywall_plan_switch", "Planbytte", {
    monthly_to_yearly: "måned til år", yearly_to_monthly: "år til måned",
  });
  if (events.mm_paywall_scroll_started || events.mm_paywall_scroll_bottom || events.mm_paywall_plan_reselected) {
    lines.push(`  Kjøpsskjerm  rullet ${n("paywall_scroll_started")} · nådde bunnen ${n("paywall_scroll_bottom")} · valgte samme plan igjen ${n("paywall_plan_reselected")}`);
  }
  describe("mm_paywall_price_notice", "Prismelding", { single: "ett alternativ", refreshing: "oppdaterer" });
  describe("mm_paywall_confirmation_action", "På bekreftelsesskjermen", {
    confirm: "bekreftet", close_button: "lukket", system_back: "tilbake",
  });
  by("Blokkert kjøpsknapp", "paywall_cta_blocked");
  by("Blokkert kjøp", "purchase_blocked");
  by("Avbrutt kjøp", "purchase_cancelled", ["source", "plan"]);
  by("Kjøpsfeil", "purchase_failed");
  by("Fullført uten tilgang", "purchase_completed_no_access", ["source", "plan"]);
  by("Uavklart ved åpning", "checkout_unresolved");
  by("Meldt fullført", "purchase_succeeded", ["source", "plan"]);
  describe("mm_purchase_environment", "Kjøpsmiljø", { sandbox: "test", production: "produksjon", unknown: "ukjent" });
}

const sections = {
  capacity:"Capacity", hormones:"Hormones", biology:"biologi", deeper:"Litt dypere",
  brief:"Daily Brief", risk:"Risk", deck:"Command Deck", hormones_lock:"låst Hormones",
  brief_lock:"låst Brief", risk_lock:"låst Risk",
};
const levels = { all:"alle", any_move:"grep", free:"gratis grep", why:"WHY vist", multi:"flere kategorier" };
const terms = {
  localized_load:"språk", content_load:"innhold", settings_save:"lagring i innstillinger",
  reminder_save:"lagring av påminnelse", notification_route:"åpning fra varsel",
  why_open:"WHY mangler innhold", why_no_layout:"ingen målt WHY-visning innen 5 s",
};
function r3Summary(lines, events, n) {
  const show = (key,title,labels) => {
    if (events["mm_"+key]) lines.push("  "+title+"  "+outcomes(events["mm_"+key],labels));
  };
  if (events.mm_today_window || events.mm_today_part_visible || events.mm_today_depth) {
    lines.push("  Today med utvidet måling  "+n("today_window")+" sammenhengende perioder");
    show("today_part_visible","Synlige overskrifter, innledninger eller kontroller",sections);
    show("today_depth","Rulledybde nådd, også ved automatisk hopp",{p25:"25 %",p50:"50 %",p75:"75 %",p100:"100 %",no_scroll:"fikk plass uten rulling"});
    lines.push("    Hver terskel telles én gang per periode. Synlighet bekrefter ikke lesing.");
  }
  const visits = ["qualified_offer","qualified_tap","qualified_paid"];
  if (visits.some(k=>events["mm_"+k])) {
    lines.push("  Bruk før tilbudet  synlig kjøpsknapp med pris / første trykk / bekreftet produksjonskjøp");
    for (const [key,title] of Object.entries(priorUse)) {
      const totals=visits.map(k=>n(k,key));
      if (totals.some(Boolean)) lines.push("    "+title+"  "+totals.join(" / "));
    }
    lines.push("    Én telling per trinn og tilbud. Test, ukjent kjøpsmiljø, prøveperioder og gjenoppretting gir ingen kjøpskreditt.");
  }
  if (events.mm_language_step) {
    lines.push("  Appspråk  oppsett / første gratisgrep / første WHY / synlig kjøpsknapp / trykk / produksjonskjøp");
    const langs=groupBy(events.mm_language_step,r=>r.source);
    for (const code of Object.keys(langs).sort()) {
      const nums=["setup","free","why","ready","tap","paid"].map(k=>sum(langs[code].filter(r=>r.detail===k)));
      lines.push("    "+code+"  "+nums.join(" / "));
    }
    lines.push("    Første bruk telles siden samtykke. Kjøpssteg telles per tilbud med språket da det åpnet. Språk er ikke land.");
  }
  if (events.mm_notification_use || events.mm_notification_purchase) {
    show("notification_use","Etter varsel",{opened:"åpnet",quick_exit:"rask utgang",free:"gratis grep",why:"WHY",multi:"flere kategorier",same_day:"senere samme dag",next_day:"neste dag"});
    show("notification_purchase","Tilbud etter varsel",{ready:"synlig kjøpsknapp",tap:"trykk",paid:"produksjonskjøp"});
    lines.push("    Innen 10 min etter varseltrykk. Rask utgang betyr bakgrunn innen 10 s uten målt engasjement.");
    lines.push("    Retur er en ny økt minst 30 min senere, synlig i 10 s uten nytt registrert varseltrykk. UTC-dager. Personlige påminnelser utelates.");
  }
  show("start_to_today","JS-oppstart til første tilgjengelige Today",timings);
  show("grant_to_today","Nytt samtykke til tilgjengelig Today",timings);
  show("activation_delay","Butikksvar til Premium",{active_on_return:"allerede aktiv ved svar",...timings});
  show("quality","Feil og manglende visningssignal",terms);
  for (const { title, scope, rows, notes, advice } of releaseSignals(n)) {
    lines.push("  " + title + " · " + scope);
    if (advice) lines.push("    " + advice);
    for (const [label, counts] of rows) lines.push("    " + label + "  " + counts);
    for (const note of notes) lines.push("    " + note);
  }
}

// A slot repeats after 112 days. An entry can arrive up to 24 hours late.
// A return can arrive during its 24-hour interval or up to one day later.
// Reconstruct only a seven-day group. Never join or infer individual users.
function entryWeeks(selected, {first,last,today,build}) {
  const relevant=selected.filter(r=>/^mm_entry(?:_d(?:1|3|7|30)|_lang(?:_d7)?)?$/.test(r.event));
  if (!relevant.length || build) return [];
  const weeks=Object.create(null);
  for (const r of relevant) {
    const offset=Number(r.event.match(/_d(\d+)$/)?.[1]||0);
    const arrived=Date.parse(r.date+"T00:00:00Z");
    const latest=Math.floor((arrived-offset*DAY)/(7*DAY));
    const week=[latest,latest-1].find(w=>"wk"+(w%16)===r.source);
    if (week==null) continue;
    const start=week*7*DAY;
    if (start<first || arrived>=start+(7+offset+(offset?2:1))*DAY) continue;
    const group=weeks[r.platform+":"+week]??={start,platform:r.platform,totals:new Map()};
    const prefix=r.event.includes("_lang")?"lang/":"use/";
    const key=prefix+r.detail;
    const series=group.totals.get(key)??{};
    series[offset]=(series[offset]||0)+r.n;
    group.totals.set(key,series);
  }
  return Object.values(weeks).sort((a,b)=>a.start-b.start||a.platform.localeCompare(b.platform))
    .map(group => ({
      ...group,
      settled: offset => group.start+(7+offset+2)*DAY<=Math.min(Date.parse(today+"T00:00:00Z"),last+DAY),
    }));
}

function entrySummary(lines, selected, opts) {
  if (!selected.some(row=>row.event.startsWith("mm_entry"))) return;
  if (opts.build) {
    lines.push("Returgrupper krever alle bygg fordi appen kan oppdateres mellom besøk. Utelat --build for å se dem.");
    return;
  }
  lines.push("", "Retur etter nytt samtykke i onboarding · alle bygg på samme plattform");
  lines.push("Første 30 min. Gruppene overlapper. D1 starter etter 24 timer. Kun hele startuker med avsluttet målevindu og opplastingsfrist.");
  lines.push("Andeler gjelder mottatte tellinger. Tapte sendinger og trukket samtykke kan gi lavere tall. Sammenhengen beviser ikke årsak.");
  let found=false;
  for (const {start,platform,totals,settled} of entryWeeks(selected,opts)) {
    const base=totals.get("use/all");
    if (!base?.[0] || !settled(1)) continue;
    found=true;
    lines.push("  "+platform+"  "+day(start)+" – "+day(start+6*DAY));
    function print(label,series,compare=false,offsets=[1,3,7,30]) {
      const get=k=>compare?(base[k]||0)-(series?.[k]||0):series?.[k]||0;
      const total=get(0);
      const cells=offsets.filter(settled).map(k=>{
        const count=get(k);
        const invalid=count<0 || count>total || total>base[0] || count>(base[k]||0);
        return "D"+k+" "+(invalid?"ufullstendig":count+"/"+total+" ("+Math.round(100*count/total)+" %)");
      });
      if (total>0 && cells.length) lines.push("    "+label+"  "+cells.join(" · "));
    }
    for (const [key,title] of Object.entries(levels)) {
      const series=totals.get("use/"+key);
      print(title,series);
      if (key==="any_move" || key==="why") print(key==="why"?"ingen målt WHY":"ingen synlige grep målt",series,true);
    }
    for (const [key,series] of totals) if (key.startsWith("lang/")) print("Språk ved valg "+key.slice(5),series,false,[7]);
  }
  if (!found) lines.push("Ingen fullførte startuker i utvalget ennå. Bruk --days 60 uten byggfilter.");
}

function summary(rows, { first, last, today, platform, build, event, all }) {
  const lines = [
    "MoodMap  " + day(first) + " – " + day(last) + " UTC · mottaksdato, aktivitetsdato for R5" + (day(last) === today ? " (i dag er ufullstendig)" : ""),
    "Bare delte hendelser. Vi kan ikke telle unike brukere eller følge enkeltpersoner.",
    "Null betyr ingen registreringer. Dekningen avhenger av versjon og samtykke.",
    "Samme bygg kan inneholde testkjøp og ekte kjøp. Bekreft inntekt i butikken.",
  ];
  const selected = rows.filter(r => (!platform || platform === r.platform) && (!build || build === r.build)
    && (!event || event === r.event));
  if (!selected.length) lines.push("Ingen registrerte treff for dette utvalget.");
  if (selected.some(r => r.event.startsWith("mm_move_"))) {
    lines.push("Dagens grep måles i sammenhengende perioder på Today. Synlig krever minst halve området i ca. ett sekund.");
  }
  if (selected.some(r => r.event.startsWith("mm_move_shortcut_"))) {
    lines.push("Snarveitrykk kan komme før synlighet måles. Visning etter trykk i samme periode sier ikke hva som utløste den.");
  }
  if (selected.some(r => ["mm_paywall_decision", "mm_paywall_exit_stage", "mm_paywall_no_tap_context"].includes(r.event))) {
    lines.push(selected.some(r=>r.event === "mm_paywall_feedback")
      ? "Frivillige svar gjelder bare dem som svarte. Flere tellere kan gjelde samme besøk."
      : "Vi kjenner ikke motivet for å lukke. Flere tellere kan gjelde samme besøk.");
  }
  if (selected.some(r => r.event === "mm_purchase_environment")) {
    lines.push("Kun bekreftede kjøp uten prøveperiode kan merkes som test eller produksjon. Noen kjøp mangler miljødata.");
  }
  if (!event) {
    for (const line of uniqueSummary(selected, {first, last, today, build, all})) lines.push(line);
  }
  const groups = groupBy(event ? selected : selected.filter(r => !isUnique(r)), r => [r.platform, r.version, r.build].join(" "));
  for (const key of Object.keys(groups).sort()) {
    const group = groups[key];
    const { platform, version, build } = group[0];
    const unique = isUnique(group[0]);
    lines.push("", (platform === "ios" ? "iOS" : "Android") + " " + version + " · bygg " + build
      + (unique ? " · bidrag per aktivitetstype og periode. Ulike perioder kan ikke summeres." : " · registrert " + sum(group)));
    if (event) {
      lines.push(event + (unique ? "  (aktivitetsdato UTC / periode / tilgang / plan / installasjonsalder)"
        : "  (mottatt UTC / kilde / detalj / plan / installasjonsalder)"));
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
    );
    moveSummary(lines, events, by, all);
    r3Summary(lines, events, n);
    lines.push(
      `  Henting av abonnementer, også automatisk  OK ${n("paywall_offerings_loaded")} · feil ${n("paywall_offerings_failed")}`,
      `  Kjøpsskjerm  vist ${n("paywall_screen_viewed")} · pris lastet ${n("paywall_pricing_loaded")} · prisfeil ${n("paywall_pricing_failed")} · lukket uten pris ${n("paywall_exit_stage","no_price")}`,
      `  Kjøpsknapp  synlig ${n("paywall_cta_visible")} · trykk ${n("paywall_cta_tapped")} · kjøp startet ${n("purchase_started")} · meldt fullført ${n("purchase_succeeded")}`,
    );
    by("Deling fra", "analytics_enabled", ["source"]);
    by("Retur etter samtykke", "optin_day", ["detail"]);
    by("Hentefeil", "paywall_offerings_failed");
    by("Prisutfall per visning", "paywall_price_result");
    purchaseSummary(lines, events, n, by, all);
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
  if (!event) entrySummary(lines,selected,{first,last,today,build});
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
    let result;
    if (opts.html || opts.monthly) {
      const selected = rows.filter(r => (!opts.platform || opts.platform === r.platform)
        && (!opts.build || opts.build === r.build));
      const weeks = entryWeeks(selected, opts);
      result = opts.html ? dashboard(selected, opts, weeks) : monthlyCsv(selected, opts, weeks);
    } else result = summary(rows, opts);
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
