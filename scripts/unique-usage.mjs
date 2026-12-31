// Local reporting only. The phone owns deduplication. A row is an increment
// on the activity date, never the full value of a rolling time series.
const DAY = 86_400_000;
const day = ms => new Date(ms).toISOString().slice(0, 10);
const windows = { r5_day: "DAU", r5_week: "WAU", r5_month: "MAU" };
export const tiers = {
  tier_free: "Gratis", tier_premium: "Premium", tier_trial: "Prøveperiode",
  tier_unknown: "Ukjent", tier_test: "Test",
};
export const features = {
  move: "Så et grep", why: "Så WHY", calendar: "Kalender", science: "Forskning",
  notification: "Åpnet varsel", paywall: "Så kjøpsskjermen", offer: "Fikk en kjøpsmulighet",
  upgraded: "Gratis → Premium",
};
const metrics = ["active", "new", "returning", "installed", "install_unknown", ...Object.keys(features)];
const keys = Object.keys(tiers);
const prefix = "mm_unique_";
export const isUnique = row => row.event.startsWith(prefix);
export function validUniqueShape(row) {
  if (!isUnique(row)) return !row.source.startsWith("r5_") && !row.detail.startsWith("tier_");
  return metrics.includes(row.event.slice(prefix.length)) && Object.hasOwn(windows, row.source)
    && Object.hasOwn(tiers, row.detail) && row.plan === "none" && row.age === "unknown";
}

function windowBounds(source, date) {
  const ms = Date.parse(date);
  if (source === "r5_day") return [ms, ms + DAY];
  if (source === "r5_week") {
    const start = ms - (new Date(ms).getUTCDay() + 6) % 7 * DAY;
    return [start, start + 7 * DAY];
  }
  const month = new Date(ms);
  const start = month.setUTCDate(1);
  return [start, month.setUTCMonth(month.getUTCMonth() + 1)];
}

function empty() {
  return Object.fromEntries(metrics.map(metric => [metric, 0]));
}
export function consistent(c) {
  return c.active === c.new + c.returning && c.installed + c.install_unknown <= c.active
    && metrics.every(key => c[key] <= c.active);
}
// A partial test upload must not suppress or validate the real totals.
export function validActivityTotal(counts) {
  return keys.every(key => key === "tier_test" || consistent(counts[key]));
}

// A build filter can lose the denominator on update. A truncated start can
// lose everyone already counted before the selected window. Never reconstruct
// weekly or monthly totals from another period type or from R4 activity.
export function uniquePeriods(rows, opts) {
  if (opts.build) return [];
  const groups = new Map();
  const today = Date.parse(opts.today);
  for (const row of rows) {
    if (!isUnique(row)) continue;
    const { source, platform, date, detail, n } = row;
    const [start, end] = windowBounds(source, date);
    if (start < opts.first || end > opts.last + DAY && opts.last < today) continue;
    const key = [source, platform, start].join("/");
    if (!groups.has(key)) groups.set(key, {
      platform, start, end, type: windows[source],
      settled: end + DAY <= today,
      range: day(start) + (source === "r5_day" ? "" : " – " + day(Math.min(end - DAY, opts.last))),
      status: end > today ? "Pågår" : end + DAY > today ? "Venter på ettersending" : "Avsluttet",
      counts: Object.fromEntries(keys.map(k => [k, empty()])),
    });
    groups.get(key).counts[detail][row.event.slice(prefix.length)] += n;
  }
  return [...groups.values()].sort((a, b) => a.platform.localeCompare(b.platform) || b.start - a.start);
}

export function activityTotal(counts) {
  const sum = empty();
  for (const key of keys) {
    if (key === "tier_test") continue;
    for (const metric of metrics) sum[metric] += counts[key][metric];
  }
  return sum;
}

export const uniqueColumns = keys.flatMap(tier => metrics.map(key =>
  "MAU_" + tier.slice(5).toUpperCase() + "_" + key.toUpperCase()));
export function monthlyValues(period) {
  return keys.flatMap(tier => {
    const c = period.counts[tier];
    return metrics.map(metric => c.active && consistent(c) ? c[metric] : "");
  });
}
export function validMonthlyValues(values) {
  return keys.every((_, i) => {
    const part = values.slice(i * metrics.length, (i + 1) * metrics.length);
    if (part.every(v => !v)) return true;
    if (!part.every(Boolean)) return false;
    const c = Object.fromEntries(metrics.map((metric, j) => [metric, Number(part[j])]));
    return c.active > 0 && consistent(c);
  });
}

export function uniqueSummary(rows, opts) {
  if (!rows.some(isUnique)) return [];
  // Never sum increments across sources or show synthetic zeros in --all.
  // This view also works for one build or a partly covered calendar period.
  if (opts.all) {
    const lines = ["", "R5 · Registrerte bidrag per aktivitetsdato i UTC, bygg, periode og tilgang.",
      "Perioder kan overlappe. Utelat --all og byggfilteret for å se aktive installasjoner."];
    for (const r of rows) if (isUnique(r)) {
      lines.push([r.platform, r.version, r.build, r.date, r.source, r.detail, r.event, r.n].join("  "));
    }
    return lines;
  }
  if (opts.build) return ["", "R5 · Utelat byggfilteret for å se aktive installasjoner på tvers av oppdateringer."];
  const lines = [
    "", "R5 · Aktive installasjoner med samtykke · aktivitetsdato i UTC · alle bygg",
    "Én telling per installasjon og fast periode. Nye betyr først målt med R5. Tilgang ved periodens første aktivitet.",
    "Installert i perioden er et eget mål blant aktive med kjent installasjonsdato. Gruppene kan overlappe.",
    "Test vises separat. Samme person kan bruke flere telefoner, installere på nytt eller gi et nytt samtykke.",
    "Døgnet etter periodeslutt kan gi ettersendinger. Perioder avkortet av datofilteret er utelatt.",
  ];
  const groups = uniquePeriods(rows, opts);
  if (!groups.length) lines.push("Ingen hele perioder i utvalget. Utvid datointervallet.");
  for (const { platform, type, range, status, counts } of groups) {
    lines.push((platform === "ios" ? "iOS" : "Android") + " · " + type + " " + range + " · " + status);
    const total = activityTotal(counts);
    lines.push(validActivityTotal(counts)
      ? "  Aktive uten kjent test " + (total.active || "—") + " · Gratis → Premium " + (total.active ? total.upgraded : "—")
      : "  Ufullstendig datagrunnlag for aktive uten kjent test");
    for (const tier of keys) {
      const c = counts[tier];
      if (!Object.values(c).some(Boolean)) continue;
      lines.push("  " + tiers[tier] + "  aktive " + c.active + " · nye " + c.new + " · tilbake " + c.returning
        + (consistent(c) ? "" : " · ufullstendig"));
      lines.push("    Installert i perioden " + c.installed + " · ukjent installasjonsdato " + c.install_unknown);
      lines.push("    " + Object.entries(features).map(([key, label]) => label + " " + c[key]).join(" · "));
    }
  }
  return lines;
}
