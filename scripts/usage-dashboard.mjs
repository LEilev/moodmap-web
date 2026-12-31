// Local output for report-app-usage.mjs. No network, secrets, client JS or raw rows.
import { features, tiers, isUnique, uniquePeriods, activityTotal, validActivityTotal, consistent, uniqueColumns, monthlyValues } from "./unique-usage.mjs";
const DAY = 86400000;
const day = ms => new Date(ms).toISOString().slice(0, 10);
const platformName = value => value === "android" ? "Android" : "iOS";
const byVersion = new Intl.Collator("en", { numeric: true });
const offsets = [1, 3, 7, 30];
const reasons = {
  feedback_price: "For dyrt",
  feedback_value: "Usikker på verdien",
  feedback_later: "Ikke akkurat nå",
  feedback_subscription: "Ønsker ikke abonnement",
  feedback_partner: "Må snakke med partneren først",
  feedback_technical: "Teknisk problem",
};
export const feedbackLabels = { feedback_shown: "vist", feedback_skipped: "hoppet over", ...reasons };
const recovered = ["auto_recovered", "late_recovered", "manual_recovered", "reconnect_recovered", "foreground_recovered"];
const priceResults = ["direct", ...recovered, "closed_loading", "closed_unpriced", "no_price"];
const prior = {
  none: "Ingen målt oppdagelse", tabs: "Faner", any_move: "Annet grep", free: "Gratisgrep",
  why_button: "WHY-knapp", why: "WHY vist", end_reached: "Slutten av WHY",
};

// Same event family and consent scope for each denominator. No inference
// from daily row order, individual identifiers, purchase attempts or screens.
function counters(rows) {
  const events = new Map();
  for (const { event, detail, n } of rows) {
    const key = event.slice(3);
    if (!events.has(key)) events.set(key, new Map());
    const values = events.get(key);
    values.set(detail, (values.get(detail) ?? 0) + n);
  }
  const count = (name, ...keys) => {
    const values = events.get(name);
    if (!values) return 0;
    if (!keys.length) keys = Array.from(values.keys());
    return keys.reduce((sum, key) => sum + (values.get(key) ?? 0), 0);
  };
  const qualified = (...details) => ["offer", "tap", "paid"].map(key => count("qualified_" + key, ...details));
  const [offers, taps, paid] = qualified();
  const exits = count("paywall_exit_stage");
  const prices = count("paywall_price_result", ...priceResults);
  const windows = count("move_window");
  const shown = count("paywall_feedback", "feedback_shown");
  return {
    count, qualified, offers, taps, paid, prices, windows, shown, exits,
    direct: count("paywall_price_result", "direct"),
    recovered: count("paywall_price_result", ...recovered),
    failed: count("paywall_price_result", "no_price"),
    waiting: count("paywall_price_result", "closed_loading"),
    unresolved: count("paywall_price_result", "closed_unpriced"),
    noPrice: count("paywall_exit_stage", "no_price"),
    moves: count("move_reach", "any_move"),
    why: count("move_reach", "why"),
    whyTap: count("move_action", "why"),
    skipped: count("paywall_feedback", "feedback_skipped"),
    answers: count("paywall_feedback", ...Object.keys(reasons)),
  };
}

function releases(rows, monthly = false) {
  const groups = new Map();
  for (const row of rows) {
    const { platform, version, build } = row;
    const month = monthly ? row.date.slice(0, 7) : "";
    const key = [month, platform, version, build].join("/");
    if (!groups.has(key)) groups.set(key, { month, platform, version, build, rows: [] });
    groups.get(key).rows.push(row);
  }
  return [...groups.values()].sort((a, b) => a.month.localeCompare(b.month)
    || a.platform.localeCompare(b.platform) || byVersion.compare(b.version, a.version) || byVersion.compare(b.build, a.build));
}

// Strictly validated month/platform/version/build followed only by integer
// counts. No daily rows, language, origin, plan, feedback reason or age.
const buildColumns = [
  "paywall_views", "fetch_ok", "fetch_failed", "exit_total", "exit_no_price",
  "price_results", "direct", "recovered", "failed", "loading", "unresolved",
  "qualified_offers", "qualified_taps", "qualified_paid", "move_windows",
  "move_reached", "why_reached", "why_pressed", "shown", "answered", "skipped",
];
const returnColumns = offsets.flatMap(n => ["d" + n + "_base", "d" + n + "_returned"]);
export const legacyColumns = ["month", "platform", "version", "build", ...buildColumns, ...returnColumns];
export const monthlyColumns = [...legacyColumns, ...uniqueColumns];
const available = (has, ...values) => has ? values : values.map(() => "");
function monthlyBuild(rows) {
  const c = counters(rows);
  const ok = c.count("paywall_offerings_loaded"), bad = c.count("paywall_offerings_failed");
  return [
    c.count("paywall_screen_viewed") || "", ...available(ok + bad, ok, bad),
    ...available(c.exits, c.exits, c.noPrice),
    ...available(c.prices, c.prices, c.direct, c.recovered, c.failed, c.waiting, c.unresolved),
    ...available(c.offers && c.offers >= c.taps && c.taps >= c.paid, c.offers, c.taps, c.paid),
    ...available(c.windows && c.moves <= c.windows, c.windows, c.moves),
    ...available(c.windows && c.why <= c.windows && c.whyTap <= c.why, c.why, c.whyTap),
    ...available(c.shown && c.answers + c.skipped <= c.shown, c.shown, c.answers, c.skipped),
  ];
}
export function monthlyCsv(rows, opts, weeks) {
  const end = Math.min(opts.last + DAY, Date.parse(opts.today));
  const nextMonth = month => Date.parse(day(Date.parse(month + "-01") + 32 * DAY).slice(0, 7) + "-01");
  const complete = month => Date.parse(month + "-01") >= opts.first && nextMonth(month) <= end;
  const output = [monthlyColumns.join(";")];
  for (const { month, platform, version, build, rows: items } of releases(rows.filter(r => !isUnique(r)), true)) {
    if (!complete(month)) continue;
    const values = monthlyBuild(items);
    if (values.some(n => n !== "")) output.push([month, platform, version, build, ...values,
      ...returnColumns.map(() => ""), ...uniqueColumns.map(() => "")].join(";"));
  }
  const grouped = new Map();
  // Share the existing cross-build row with mature returns. MAU uses
  // activity months, independently of the R3 cohort's start week.
  const months = new Map();
  for (const period of uniquePeriods(rows, opts)) {
    if (period.type !== "MAU" || !period.settled) continue;
    const key = day(period.start).slice(0, 7) + ";" + period.platform;
    months.set(key, monthlyValues(period));
    grouped.set(key, []);
  }
  for (const week of weeks) {
    const month = day(week.start).slice(0, 7);
    if (!complete(month)) continue;
    const key = month + ";" + week.platform;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(week);
  }
  for (const [key, list] of grouped) {
    // Include a month only after even its last possible group has matured.
    const monthEnd = nextMonth(key.slice(0, 7));
    const lastStart = Math.floor((monthEnd - 1) / (7 * DAY)) * 7 * DAY;
    const values = offsets.flatMap(d => {
      if (lastStart + (7 + d + 2) * DAY > end) return ["", ""];
      let base = 0, returned = 0;
      for (const week of list) {
        const series = week.totals.get("use/all");
        if (!series) continue;
        if ((series[d] || 0) > (series[0] || 0)) return ["", ""];
        base += series[0] || 0;
        returned += series[d] || 0;
      }
      return available(base, base, returned);
    });
    const crossBuild = [...values, ...(months.get(key) ?? uniqueColumns.map(() => ""))];
    if (crossBuild.some(n => n !== "")) output.push([key, "all", "all", ...buildColumns.map(() => ""), ...crossBuild].join(";"));
  }
  return output.join("\n");
}

const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const fmt = n => n.toLocaleString("nb-NO");
const missing = "—";
function ratio(part, base) {
  if (!base && !part) return missing;
  if (part > base || part < 0) return "Ufullstendig";
  const label = fmt(part) + " / " + fmt(base);
  if (base < 20) return label + " · få tall";
  const percent = (100 * part / base).toLocaleString("nb-NO", { maximumFractionDigits: 1 });
  return label + " · " + percent + " %";
}
function table(headers, rows) {
  return `<div class="table"><table><thead><tr>${headers.map(t=>`<th scope="col">${esc(t)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([label,...values])=>`<tr><th scope="row">${esc(label)}</th>${values.map((value,i)=>`<td data-col="${esc(headers[i+1])}">${esc(value)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function heading(scope, title) {
  return `<div class="over">${esc(scope)}</div><h3>${esc(title)}</h3>`;
}
function card(label, value, description) {
  return `<div class="card"><b>${esc(label)}</b><strong>${esc(value)}</strong><small>${esc(description)}</small></div>`;
}
function diagnosis(c) {
  if (c.failed || c.noPrice) return "Undersøk visninger som endte uten pris før du vurderer prisnivået. Test en ny installasjon, svakt nett og retur til appen på fysisk enhet.";
  if (c.waiting || c.unresolved) return "Noen lukket før prisen var avklart. Test ventetid og ny henting før du tolker kjøpsinteressen.";
  if (c.taps > c.offers || c.paid > c.taps) return "Ufullstendig kjøpsforløp i perioden. Utvid tidsrommet og kontroller tapte innsendinger før du tolker forholdstall.";
  if (!c.offers) return "Ingen registrert kjøpsmulighet i R3. Sjekk versjon, samtykke og knappens synlighet før du vurderer salget.";
  if (c.count("purchase_failed") || c.count("purchase_completed_no_access")) return "Sjekk kjøpsfeil og forsinket Premium-tilgang mot butikkens rapporter.";
  if (c.offers < 20) return "Få målte kjøpsmuligheter. Vent med å endre pris og se på flere visninger i samme bygg.";
  if (!c.taps) return "Ingen registrerte trykk etter en synlig kjøpsknapp. Undersøk verdiforklaringen og frivillige svar.";
  return "Sammenlign trinnene per bygg. Avstem produksjonskjøp med butikken før du vurderer endringer.";
}
function pricing(c, android) {
  const n = c.count;
  let html = heading("Grunnmåling", "Fikk appen hentet prisene?");
  const ok = n("paywall_offerings_loaded"), failed = n("paywall_offerings_failed");
  html += `<p>Tilbudshenting inkludert nye forsøk · ${ok} vellykkede og ${failed} mislykkede. Samme skjerm kan utløse flere forsøk.</p>`;
  const steps = ["paywall_screen_viewed","paywall_pricing_loaded","paywall_cta_visible","paywall_cta_tapped","purchase_started"];
  if (steps.some(key=>n(key))) {
    html += table(["Grunnmåling","Skjerm vist","Pris lastet","Knapp synlig","Kjøpstrykk","Startet i butikk"],
      [["Mottatt", ...steps.map(key=>n(key))]]);
    html += "<p>Trinnene telles separat og kan omfatte flere besøk. Bruk R3-tallene under for tilbud med bekreftet kjøpsmulighet.</p>";
  }
  if (failed) {
    const causes = [
      ["Tidsgrense i appen","offer_timeout"], ["Tidsgrense i butikken · 32","rc_32"],
      ["Frakoblet · 35","rc_35"], ["Blokkert tjeneste · 33","rc_33"],
      ["Nettverksfeil · 10","rc_10"], ["Butikkfeil · 2","rc_2"],
      ["Konfigurasjon · 23","rc_23"], ["Kobling av tilbud","offer_mapping"],
      ["Ingen abonnementspakker","no_subscription_packages"], ["Ugyldig pakke eller pris","unsupported_packages"],
    ].map(([label,code]) => [label,n("paywall_offerings_failed",code)]).filter(([,value]) => value);
    const rest = failed - causes.reduce((sum,[,value]) => sum + value, 0);
    if (rest) causes.push(["Annet eller ukjent",rest]);
    html += table(["Hentefeil","Forsøk"], causes);
    if (n("paywall_offerings_failed","rc_35","rc_33","rc_32","offer_timeout")) {
      html += "<p>Kontroller om telefonen fikk pris etter gjenoppkobling eller et nytt forsøk. Henteforsøk og utfall per visning har ulike nevnere.</p>";
    }
  }
  if (android && c.prices) {
    const results = [
      ["Pris direkte", c.direct], ["Pris etter nytt forsøk eller sent svar", c.recovered],
      ["Lukket etter prisfeil", c.failed], ["Lukket under lasting", c.waiting],
      ["Lukket uten avklart pris", c.unresolved],
    ];
    html += table(["Android per kjent prisutfall", "Antall", "Av alle kjente utfall"],
      results.map(([label,n])=>[label,n,ratio(n,c.prices)]));
    html += "<p>Ett kjent prisutfall per visning. Et prisutfall kan mangle ved avbrudd. Pris alene garanterer ingen brukbar kjøpsknapp.</p>";
  } else if (android) html += "<p>Android mangler prisutfall per visning i utvalget. Se også på trinnet ved lukking.</p>";
  if (c.exits) html += table(["Trinn ved lukking", "Uten pris", "Pris alene", "Klar, usett", "Synlig uten trykk", "Trykket"],
    [["Mottatt",...["no_price","price_only","ready_unseen","seen_no_tap","tapped"].map(key=>n("paywall_exit_stage",key))]]);
  return html;
}
function funnel(c) {
  let html = heading("R3 · tilbud", "Hvor stopper kjøpet?");
  if (c.offers + c.taps + c.paid) {
    const rows = [["Alle tilbud", c.offers, c.taps, c.paid]];
    for (const [key,label] of Object.entries(prior)) {
      const counts = c.qualified(key);
      if (counts.some(Boolean)) rows.push([label,...counts]);
    }
    html += table(["Før tilbudet", "Klar og synlig", "Trykk", "Kjøp", "Trykk / tilbud", "Kjøp / trykk"],
      rows.map(([label,offers,taps,paid])=>[label,offers,taps,paid,ratio(taps,offers),ratio(paid,taps)]));
    html += "<p>Høyeste målte bruk før tilbudet. Første trykk per tilbud. Bare bekreftede produksjonskjøp etter trykk, uten prøveperiode, test eller gjenoppretting. Summer kan krysse datogrenser.</p>";
  } else html += "<p>Ingen mottatte trinn for kvalifiserte tilbud i dette utvalget.</p>";
  const cases = [
    ["Kjøp blokkert", "purchase_blocked"], ["Avbrutt", "purchase_cancelled"],
    ["Kjøpsfeil", "purchase_failed"], ["Fullført uten tilgang", "purchase_completed_no_access"],
  ].map(([label,name])=>[label,c.count(name)]).filter(([,n])=>n);
  if (cases.length) html += table(["Separate feilsignaler fra grunnmålingen", "Registreringer"], cases);
  return html;
}
function feedback(c) {
  if (!c.count("paywall_feedback")) return "<p>Ingen registrerte spørsmål eller frivillige svar i utvalget.</p>";
  const rows = Object.entries(reasons).map(([key,label])=>[label,c.count("paywall_feedback",key)]);
  return `<p>Vist ${c.shown} · Besvart ${c.answers} · Hoppet over ${c.skipped}. ${c.shown < c.answers + c.skipped ? "Ufullstendig datagrunnlag." : "Svarandel " + ratio(c.answers,c.shown) + "."}</p>`
    + table(["Valgt forklaring", "Svar", "Andel av svar"],rows.map(([label,n])=>[label,n,ratio(n,c.answers)]))
    + "<p>Spørsmålet krever nytt samtykke i R4. Frivillige svar gjelder bare dem som svarte. Et manglende svar er ingen oppgitt grunn. «Teknisk problem» er selvrapportert.</p>";
}
function discovery(c) {
  let html = heading("Utvidet deling · Today", "Blir grepene sett og brukt?");
  if (!c.windows && !c.moves && !c.why && !c.whyTap) return html + "<p>Ingen målbare perioder mottatt.</p>";
  const parts = { any_move: "Minst ett grep", free: "Gratisgrep", locked: "Låst grep", premium: "Premium-grep", tabs: "Faner", why: "WHY-knapp", shortcut: "Snarvei" };
  html += table(["Del av Today","Synlig / perioder","Trykk etter synlighet / synlig"], Object.entries(parts).map(([key,label])=>{
    const reach=c.count("move_reach",key);
    return [label,ratio(reach,c.windows),["free","premium","any_move"].includes(key)?missing:ratio(c.count("move_action",key),reach)];
  }));
  return html + "<p>Minst halve området på skjermen i omtrent ett sekund. Handling gjelder samme type i samme periode. Lav synlighet med mange trykk etter visning gir grunn til å teste plasseringen. Synlighet beviser ingen lesing.</p>";
}
// Shared by the local dashboard and terminal. These are independent counts.
// A version check can precede a display in a different reporting window.
// A higher version is always observed under its own release and build.
export function releaseSignals(n) {
  const sections = [];
  const check = key => n("update_check", "upd_" + key);
  const notice = key => n("update_notice", "upd_" + key);
  const adopted = key => n("update_adoption", "upd_" + key);
  const rating = key => n("rating", key);
  const path = key => n("rating_path", "review_" + key);
  const add = (rows, label, read, labels) => {
    const values = Object.entries(labels).map(([key, name]) => [name, read(key)]).filter(([,count]) => count);
    if (values.length) rows.push([label, values.map(([name,count]) => name + " " + fmt(count)).join(" · ")]);
  };
  const rows = [];
  if (n("update_check")) rows.push(["Fullførte versjonskontroller", fmt(n("update_check"))]);
  const sources = { play:"Google Play", apple:"App Store", web:"server", cache:"lagret svar", fallback:"reservekilde" };
  for (const [suffix,label] of [["available","Ny versjon meldt"],["current","Ingen nyere versjon meldt"]]) {
    add(rows, label, key => check(key + "_" + suffix), sources);
  }
  add(rows, "Andre kontrollutfall", check, {
    cache_veto:"lagret svar stanset varsel", unavailable:"ingen avklaring", incompatible:"uforenlig systemversjon",
    offline:"frakoblet", required:"oppdatering påkrevd", check_error:"feil",
  });
  add(rows, "Før visning", notice, {
    queued:"i kø", deferred:"utsatt", snoozed:"ventetid før påminnelse", muted:"dempet",
  });
  const displays = notice("shown") + notice("reminder");
  if (displays) rows.push(["Visninger av oppdateringsvarselet", fmt(displays) + " i alt · første visning " +
    fmt(notice("shown")) + " · påminnelse " + fmt(notice("reminder"))]);
  add(rows, "Valg i varselet", notice, { later:"senere", dismiss:"lukket" });
  add(rows, "Butikklenke i varselet", notice, { store_tap:"trykk", store_open:"godtatt av systemet", store_fail:"feil" });
  add(rows, "Butikklenke ved påkrevd oppdatering", notice, {
    required_tap:"trykk", required_open:"godtatt av systemet", required_fail:"feil",
  });
  add(rows, "Første observerte bruk av høyere versjon", adopted, {
    after_store:"etter godtatt butikklenke", after_notice:"etter varsel", other:"annen overgang",
  });
  if (rows.length) {
    const advice = notice("store_fail") || notice("required_fail") ? "Test butikklenken på denne plattformen."
      : check("check_error") || check("unavailable") ? "Kontroller om versjonskilden svarer for dette bygget."
      : notice("queued") && !displays ? "Appen la varsler i kø, men ingen visning ble registrert i utvalget. Sjekk når Today kan vise varselet."
      : "";
    const notes = [];
    if (n("update_check")) notes.push("Hver fullførte kontroll gir ett utfall. En tilgjengelig versjon kan være meldt uten at varselet vises.");
    if (check("web_available") || check("web_current")) notes.push("Server betyr manuelt angitt versjon, brukt som reserve på Android.");
    if (check("fallback_available") || check("fallback_current")) notes.push("Reservekilden brukes når den vanlige versjonskontrollen svikter.");
    if (n("update_notice")) notes.push("Kø og visning telles separat. En godtatt butikklenke bekrefter bare at systemet tok imot den.");
    if (n("update_adoption")) notes.push("Versjonsbyttet telles på den nye versjonen og kan skyldes automatisk oppdatering. Tallene viser ingen årsakssammenheng og gir ingen konverteringsrate.");
    sections.push({ title:"Når oppdateringen fram?", scope:"Nytt samtykke til utvidet deling", rows, notes, advice });
  }
  const reviews = [];
  add(reviews, "Vurderingsforespørsel · R3", rating, {
    eligible:"aktuell", requested:"forespurt", unavailable:"utilgjengelig",
    returned:"systemkall fullført", error:"feil",
  });
  add(reviews, "Utløser · nytt samtykke", path, {
    why:"WHY lukket", today_action:"handling på Today", today_idle:"åtte sekunder på Today",
  });
  if (reviews.length) {
    const notes = ["Systemkallet bekrefter verken vist dialog eller avgitt vurdering. Stjerner registreres ikke."];
    if (n("rating_path")) notes.push("Utløseren telles kun ved en forespørsel med nytt utvidet samtykke. R3 omfatter også eldre samtykker. Hold utvalgene adskilt.");
    const advice = rating("error") ? "Undersøk feil i vurderingskallet på en fysisk telefon."
      : rating("unavailable") && !rating("requested") ? "Sjekk om butikken støtter vurderingskallet i dette bygget." : "";
    sections.push({ title:"Ber appen om vurdering?", scope:"Vurdering i appen", rows:reviews, notes, advice });
  }
  const manual = [];
  add(manual, "Vurder MoodMap i Innstillinger", rating, {
    settings:"trykk", settings_open:"godtatt av systemet", settings_failed:"feil",
  });
  if (manual.length) {
    sections.push({ title:"Åpner brukerne vurderingslenken?", scope:"Nytt samtykke til utvidet deling", rows:manual,
      notes:["Teller handlinger. En godtatt lenke bekrefter verken at butikksiden ble vist eller at en vurdering ble sendt."],
      advice:rating("settings_failed") ? "Test vurderingslenken i Innstillinger på denne plattformen." : "" });
  }
  return sections;
}
function signalPanel(c) {
  return releaseSignals(c.count).map(({ title, scope, rows, notes, advice }) =>
    heading(scope, title) + (advice ? '<div class="note">' + esc(advice) + "</div>" : "") +
    table(["Trinn", "Mottatte tellinger"], rows) + "<p>" + esc(notes.join(" ")) + "</p>").join("");
}
function release({platform, version, build, rows}, i) {
  const c = counters(rows);
  return `<article id="b${i}">
    <div class="over">${esc(platformName(platform))} · bygg ${esc(build)}</div>
    <h2>${esc(platformName(platform))} ${esc(version)}</h2>
    <div class="note">${esc(diagnosis(c))}</div>
    <div class="cards">${card("Lukket uten pris",ratio(c.noPrice,c.exits),"Av registrerte lukkinger · grunnmåling")}
    ${card("Kjøpstrykk",ratio(c.taps,c.offers),"Av synlige, klare tilbud · R3")}
    ${card("Produksjonskjøp",ratio(c.paid,c.taps),"Av første kjøpstrykk · R3")}
    ${card("Grep synlig",ratio(c.moves,c.windows),"Av målbare perioder · utvidet")}</div>
    ${pricing(c,platform==="android")}${funnel(c)}
    ${heading("Frivillig svar", "Hva svarte de som lukket?")}${feedback(c)}
    ${discovery(c)}${paths(rows)}${signalPanel(c)}
    <a href="#top">Til toppen ↑</a>
  </article>`;
}
function retention(weeks, build) {
  const rows = [];
  for (const { start, platform, totals, settled } of weeks) {
    const base = totals.get("use/all");
    if (!base?.[0] || !settled(1)) continue;
    rows.push([platformName(platform),day(start),...offsets.map(offset=>settled(offset)?ratio(base[offset]||0,base[0]):"Venter")]);
  }
  return `<article id="retur"><div class="over">R3 · alle bygg per plattform</div><h2>Kommer de tilbake?</h2>
    <p>Startuken følger et nytt ja i onboarding. D1 er 24 til under 48 timer etter valget. Vi venter på hele ukens målevindu og opplastingsfristen før vi viser en andel.</p>
    ${build ? "<p>Utelat byggfilteret for å inkludere retur etter appoppdatering.</p>" : rows.length
      ? table(["Plattform","Uke fra",...offsets.map(d=>"D"+d)],rows)
      : "<p>Ingen ferdig observerte startuker. Bruk minst 60 dager og alle bygg.</p>"}
    <p>Frafall kan også skyldes at deling ble slått av eller sendinger gikk tapt. Vi kjenner ingen fullstendig installasjons- eller samtykkeandel.</p></article>`;
}

function segmentRows(rows, event, initial, labels) {
  const data = [];
  const groups = new Map();
  for (const row of rows) if (row.event === event && Object.hasOwn(labels,row.source)) {
    if (!groups.has(row.source)) groups.set(row.source, []);
    groups.get(row.source).push(row);
  }
  for (const [source, list] of groups) {
    const { count } = counters(list);
    data.push([labels[source], ...[initial,"free","why","ready","tap","paid"].map(key=>count(event.slice(3),key))]);
  }
  return data;
}
function paths(rows) {
  const variants = segmentRows(rows,"mm_moves_variant","exposed",{moves_a:"A",moves_b:"B"});
  const channels = segmentRows(rows,"mm_channel_step","opened",{
    channel_web:"Nettsted",channel_tiktok:"TikTok",channel_instagram:"Instagram",
    channel_youtube:"YouTube",channel_search:"Søk",channel_other:"Annet",
  });
  const heads = ["Gratisgrep","WHY","Klar knapp","Trykk","Kjøp"];
  let html = heading("Egne utvalg", "Hva skjer etter åpning?");
  if (channels.length || variants.length) html += "<p>Hvert trinn telles høyst én gang per målt periode i forgrunnen. Åpning og eksponering har egne målevinduer på opptil ti minutter. Et tilbud åpnet i vinduet kan få et senere kjøpssvar.</p>";
  if (channels.length) html += table(["Kanal","Åpning",...heads],channels);
  else html += "<p>Ingen registrerte åpninger eller senere trinn fra merkede lenker.</p>";
  html += "<p>Bare godkjente, merkede lenker åpnet i appen kan tilskrives en kanal. Organiske installasjoner og senere installasjoner via butikken mangler. Ingen sikker årsakssammenheng.</p>";
  if (variants.length) html += table(["Moves","Eksponering",...heads],variants)
    + "<p>A viser snarveien før Hormones, B etter. Eksponering betyr at plasseringen ble aktivert på Today. Synlighet måles separat. Ingen vinner kåres fra enkelttreff.</p>";
  else html += "<p>Ingen registrerte Moves-varianter. Testen må aktiveres særskilt.</p>";
  return html;
}

const periodNames = { DAU: "Dag", WAU: "Uke", MAU: "Måned" };
function activityDetails(period, open) {
  const { counts, type, range, status } = period;
  const total = activityTotal(counts);
  const known = Object.keys(tiers).filter(k => Object.values(counts[k]).some(Boolean));
  const partial = !validActivityTotal(counts);
  const show = (k, field) => {
    const c = counts[k];
    if (!consistent(c)) return "Ufullstendig";
    return ratio(c[field], c.active);
  };
  const title = periodNames[type] + " · " + range + " · " + status;
  return `<details class="period"${open ? " open" : ""}>
    <summary>${esc(title)}<span>${partial ? "Ufullstendig" : total.active ? fmt(total.active) + " aktive" : "Bare test"}</span></summary>
    ${partial ? '<div class="note">Ufullstendig datagrunnlag. Kontroller ettersendinger eller tapte rader før du sammenligner gruppene.</div>' : ""}
    ${table(["Tilgang ved start", "Aktive", "Nye i R5", "Tilbake", "Installert i perioden", "Ukjent installasjonsdato", "Gratis → Premium"],
      known.map(k => [tiers[k], ...["active","new","returning","installed","install_unknown","upgraded"].map(key => fmt(counts[k][key]))]))}
    ${total.active && !partial ? `<p><b>Uten kjent test</b> · Nye i R5 ${fmt(total.new)} · Tilbake ${fmt(total.returning)} · Gratis → Premium ${fmt(total.upgraded)}</p>` : ""}
    ${table(["Bruk / aktive", ...known.map(k => tiers[k])],
      Object.entries(features).filter(([key]) => key !== "upgraded")
        .map(([key,label]) => [label, ...known.map(k => show(k, key))]))}
    <p>Fra gratis til Premium blant dem som startet perioden med gratis tilgang · ${esc(known.includes("tier_free")
      && consistent(counts.tier_free) ? ratio(counts.tier_free.upgraded, counts.tier_free.active) : missing)}</p>
  </details>`;
}

function activity(rows, opts) {
  const head = '<article id="aktive"><div class="over">R5 · Nytt samtykke · Alle bygg</div><h2>Hvor mange bruker MoodMap?</h2>';
  if (opts.build) return head + "<p>Utelat byggfilteret. Tellingen følger installasjonen gjennom oppdateringer.</p></article>";
  if (!rows.some(isUnique)) return head + "<p>Ingen registrerte treff for R5. Kontroller appversjon, samtykke og overføring før du tolker dette som manglende bruk.</p></article>";
  const periods = uniquePeriods(rows, opts);
  if (!periods.length) return head + "<p>Datofilteret dekker bare deler av periodene. Utvid utvalget for å få med periodestart og periodeslutt.</p></article>";
  let html = head + `<p>Kortene viser aktive installasjoner i siste målte døgn, uke og måned, uten kjent test.
    Tilgangen ved første aktivitet avgjør gruppen for hele perioden.</p>
    <details class="history"><summary>Slik tolker du tallene</summary>
    <p>Telefonen teller én gang per UTC-døgn, uke fra mandag og kalendermåned. En person kan ha flere enheter, installere på nytt eller gi nytt samtykke.</p>
    <p>Nye i R5 og tilbake utgjør de aktive. Nye i R5 er først målt i perioden og kan ha hatt appen lenge. Installert i perioden teller aktive der telefonen bekrefter installasjon i samme periode. For døgn gjelder det installasjoner på den viste datoen.</p>
    <p>Gratis → Premium teller bekreftede produksjonskjøp fra gratis tilgang, uten prøveperioder. Tilgangen kan ha endret seg siden første aktivitet.
    Dermed kan også en annen startgruppe inneholde en oppgradering. Premium er tilgang og bekrefter ikke betaling.</p></details>`;
  for (const platform of ["android", "ios"]) {
    const groups = periods.filter(p => p.platform === platform);
    if (!groups.length) continue;
    html += heading("Aktivitetsdato · UTC", platformName(platform));
    const latest = [];
    html += '<div class="cards">' + Object.entries(periodNames).map(([type,label]) => {
      const p = groups.find(x => x.type === type);
      if (!p) return card(label + " · " + type, missing, "Ingen dekket periode med treff");
      latest.push(p);
      const t = activityTotal(p.counts);
      const split = Object.keys(tiers).filter(k => k !== "tier_test" && p.counts[k].active)
        .map(k => tiers[k] + " " + fmt(p.counts[k].active)).join(" · ");
      const valid = validActivityTotal(p.counts);
      return card(label + " · " + type + " · " + p.status, valid ? t.active ? fmt(t.active) : "Bare test" : "Ufullstendig",
        p.range + (valid && split ? " · " + split : ""));
    }).join("") + "</div>";
    html += latest.map((p,i) => activityDetails(p, i === 0)).join("");
    const previous = groups.filter(p => !latest.includes(p));
    if (previous.length) html += '<details class="history"><summary>Tidligere perioder · ' + platformName(platform)
      + "</summary>" + previous.map(p => activityDetails(p, false)).join("") + "</details>";
  }
  return html + `<p>Bare perioder som dekkes av utvalget eller fortsatt pågår vises. Ettersending kan ta opptil ett døgn.
    En strek eller en utelatt gruppe betyr manglende grunnlag. Funksjonsbruk kan overlappe. Summer aldri dagsverdier til en uke eller måned.</p>
    <a href="#top">Til toppen ↑</a></article>`;
}

const styles = `
:root{--ink:#152f3b;--green:#02695d;--muted:#466068;--line:#d7e0dc;font:16px/1.52 system-ui,sans-serif;color:var(--ink);background:#faf8f3}
*{box-sizing:border-box}body,h1,h2,h3,p{margin:0}header{background:var(--ink);color:white;padding:34px 0}
main,.wrap{width:min(94%,1140px);margin:auto}main{padding-bottom:40px}header span{color:#ff9c85;font-weight:730}
h1,h2,h3{line-height:1.15;letter-spacing:-.035em}h1{font-size:clamp(2rem,5vw,3.25rem);margin:18px 0 12px}
h2{font-size:clamp(1.65rem,4vw,2.3rem)}h3{font-size:1.4rem}p{margin:10px 0;color:var(--muted);max-width:85ch}
nav,.cards{display:flex;flex-wrap:wrap;gap:10px;margin:22px 0}a{color:var(--green);font-weight:650;text-underline-offset:3px}
nav a{border:1px solid var(--line);border-radius:22px;padding:9px 15px;background:white;text-decoration:none}
nav a:hover,a:focus-visible{background:#daf0e9;outline:2px solid var(--green)}
article{background:white;border:1px solid var(--line);border-radius:18px;padding:clamp(14px,3.6vw,40px);margin:22px 0}
.over{color:var(--green);font-size:.86rem;font-weight:730;letter-spacing:.04em;margin:31px 0 6px}
article>.over:first-child{margin-top:0}.note{padding:14px 18px;background:#fff0e9;border-left:4px solid #dc694c;margin-top:18px}
.card{flex:1 1 215px;padding:15px;background:#eff6f3;border-radius:12px}.card b{font-size:.94rem}.card strong{display:block;line-height:1.3;font-size:1.36rem;margin:6px 0;color:var(--green)}
small{color:var(--muted)}.table{overflow-x:auto;margin:15px 0}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}
th,td{text-align:right;padding:10px 12px;border-bottom:1px solid var(--line);font-size:.94rem}th:first-child{text-align:left}
thead th{font-size:.84rem;color:white;background:var(--ink)}tbody th{font-weight:620}tbody tr:nth-child(even){background:#f6f8f7}
article>a{display:inline-block;margin-top:10px}
.period{border-top:1px solid var(--line);font-variant-numeric:tabular-nums}
summary{padding:14px 0;font-weight:650;color:var(--green);cursor:pointer}
summary:hover,summary:focus-visible{text-decoration:underline;text-underline-offset:3px}
.period summary span{display:inline-block;padding:2px 9px;margin-left:8px;border-radius:8px;background:#eff6f3}
.history{margin-top:8px;padding:0 16px;background:#f6f8f7;border-radius:12px}
.period[open],.history[open]{padding-bottom:12px}
.period summary,.period td,.period th{overflow-wrap:anywhere}
@media(max-width:760px){.card{flex-basis:145px}thead{position:absolute;clip-path:inset(100%);width:1px;height:1px;overflow:hidden}
table,tbody,tr,td,th{display:block}tbody tr{border:1px solid var(--line);margin-bottom:10px;border-radius:10px;padding:8px}
td{display:flex;justify-content:space-between;gap:16px}td:before{content:attr(data-col);text-align:left;color:var(--muted)}
th,td{padding:6px}td:last-child{border:0}tbody th{color:var(--green)}}
@media print{nav,a,article>a{display:none}article{border:0;padding:0}header,header span,thead th{color:var(--ink);background:white}
tr,.card,.note{break-inside:avoid}h2,h3,.over{break-after:avoid}}
`;
export function dashboard(rows, opts, weeks) {
  const groups = releases(rows.filter(r => !isUnique(r)));
  const links = groups.map(({platform,version,build},i)=>
    `<a href="#b${i}">${esc(platformName(platform))} ${esc(version)} · ${esc(build)}</a>`).join("");
  return `<!doctype html>
<html lang="nb"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MoodMap · Bruk og kjøp</title><style>${styles}</style></head>
<body id="top"><header><div class="wrap"><span>MoodMap</span> &nbsp; / &nbsp; Privat rapport
<h1>Bruk og kjøp</h1>${day(opts.first)} – ${day(opts.last)} UTC · mottaksdato, aktivitetsdato for R5${day(opts.last)===opts.today?" · siste dag er ufullstendig":""}
</div></header><main>
<nav aria-label="Hopp til aktivitet, bygg eller retur"><a href="#aktive">Aktive installasjoner</a>${links}<a href="#retur">Retur</a></nav>
<p>Vi teller registreringer. Samme person kan bidra flere ganger. Samtykkeomfangene overlapper. Bruk bare nevneren som står ved hvert tall.</p>
<p>En strek betyr manglende grunnlag. Null betyr ingen mottatte treff. Ved færre enn 20 i nevneren skjules prosenten. Grensen er en lesehjelp og sier ingenting om statistisk sikkerhet.</p>
${activity(rows, opts)}
${groups.length?groups.map(release).join(""):"<article>Ingen registrerte treff fra grunnmåling til R4 i dette utvalget.</article>"}
${retention(weeks,opts.build)}
<footer><small>Kun lokal visning · Tallene er ikke en inntektsrapport. Avstem betalinger mot butikkene.</small></footer>
</main></body></html>`;
}
