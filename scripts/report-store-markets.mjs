#!/usr/bin/env node
// Offline only, one RevenueCat project per run. The export may contain private
// subscriber attributes. Never place it in this project or a public directory.
// https://www.revenuecat.com/docs/integrations/scheduled-data-exports/transactions
import { readFileSync, statSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createHmac, randomBytes } from "node:crypto";
import { pathToFileURL } from "node:url";

const required = [
  "store", "store_transaction_id", "renewal_number", "updated_at",
  "is_sandbox", "is_trial_period", "is_auto_renewable", "ownership_type", "refunded_at",
  "purchased_currency", "price_in_purchased_currency", "purchase_price_in_purchased_currency",
];
const help = [
  'Kjør i moodmap-web med en lokal RevenueCat Transactions-eksport.',
  'node scripts/report-store-markets.mjs "transactions.csv.gz" > markeder.csv',
  'Bruk én full eksport eller en full eksport fulgt av alle relevante oppdateringer fra samme prosjekt.',
  'Flere filer kan oppgis med mellomrom. CSV og CSV.GZ i UTF-8, inntil 64 MiB utpakket per fil.',
  'Oppbevar kildefilene utenfor prosjektmappen. Ingen data sendes til MoodMap.',
  'Påkrevde kolonner er ' + required.join(", ") + ".",
  'Ta også med country, country_source, product_duration, is_trial_conversion, start_time og end_time.',
].join("\n");
const invalid = () => { throw new Error("Ugyldig eksport"); };

// Comma-delimited UTF-8, including embedded quotes, commas and line breaks
// in unselected JSON columns. Abort on malformed input before printing any CSV.
function* records(csv) {
  let row = [], field = "", quoted = false, closed = false;
  for (let i = 0; i <= csv.length; i++) {
    const c = csv[i] ?? "\n";
    if (quoted) {
      if (c !== '"') field += c;
      else if (csv[i + 1] === '"') { field += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (c === "," || c === "\n" || c === "\r") {
      row.push(field.trim());
      field = "";
      closed = false;
      if (c === ",") continue;
      if (row.length > 1 || row[0]) yield row;
      row = [];
      if (c === "\r" && csv[i + 1] === "\n") i++;
    } else if (closed) invalid();
    else if (c === '"') {
      if (field) invalid();
      quoted = true;
    } else field += c;
  }
  if (quoted) invalid();
}

function timestamp(value) {
  // UTC timestamps from the Transactions feed, sortable down to microseconds.
  const m = /^(\d{4}-\d\d-\d\d)[ T](\d\d?):([0-5]\d):([0-5]\d)(?:\.(\d{1,9}))?(?:Z| UTC|\+00:?00)?$/.exec(value);
  if (!m || +m[2] > 23 || !Number.isFinite(Date.parse(m[1])) ||
    new Date(m[1]).toISOString().slice(0, 10) !== m[1]) invalid();
  return m[1] + m[2].padStart(2, "0") + m[3] + m[4] + (m[5] || "").padEnd(9, "0");
}
function amount(value) {
  // Exact decimal comparisons and sums, no interpretation of currency symbols.
  const m = /^(\d{1,15})(?:\.(\d{1,12}))?$/.exec(value);
  return m ? BigInt(m[1] + (m[2] || "").padEnd(12, "0")) : null;
}
function decimal(value) {
  const n = String(value).padStart(13, "0");
  return (n.slice(0, -12) + "," + n.slice(-12)).replace(/0+$/, "").replace(/,$/, "");
}
const empty = value => !value || /^null$/i.test(value);
const yes = value => /^true$/i.test(value);
const no = value => /^false$/i.test(value);

function classify(get, store, number) {
  if (!["app_store", "play_store", "stripe"].includes(store) || !yes(get("is_auto_renewable")) ||
    !no(get("is_trial_period")) || !empty(get("refunded_at"))) return null;
  const ownership = get("ownership_type").toUpperCase();
  if (ownership !== "PURCHASED" && (store === "app_store" || !empty(ownership))) return null;
  // Play can invalidate a transaction by backdating its expiration.
  if (!empty(get("start_time")) && !empty(get("end_time")) &&
    timestamp(get("end_time")) <= timestamp(get("start_time"))) return null;
  const currency = get("purchased_currency").toUpperCase();
  const price = amount(get("purchase_price_in_purchased_currency"));
  // A partial refund can change revenue without setting refunded_at.
  if (!price || price !== amount(get("price_in_purchased_currency")) ||
    !/^[A-Z]{3}$/.test(currency) || ["XXX", "XTS"].includes(currency)) return null;

  const source = get("country_source").toLowerCase();
  const country = get("country").toUpperCase();
  const known = source === "from_sdk" && /^[A-Z]{2}$/.test(country) && country !== "ZZ";
  const market = known ? country : "ukjent";
  const origin = known ? "butikk" : source === "estimated" ? "estimat utelatt" : "ukjent";
  const duration = get("product_duration").toUpperCase();
  const plan = duration === "P1M" ? "måned" : ["P1Y", "P12M"].includes(duration) ? "år" : "annen/ukjent";
  const conversion = get("is_trial_conversion");
  const kind = yes(conversion) ? "trial" : number === "1" ? "initial" : no(conversion) ? "renewal" : "unclear";
  return { group: [store, market, origin, plan, currency, decimal(price)].join(";"), price, kind };
}

const limit = 64 * 1024 * 1024;
function readLocal(path) {
  const stat = statSync(path);
  if (!stat.isFile() || stat.size > limit) invalid();
  const bytes = readFileSync(path);
  const raw = bytes[0] === 31 && bytes[1] === 139 ? gunzipSync(bytes, { maxOutputLength: limit }) : bytes;
  return new TextDecoder("utf-8", { fatal: true }).decode(raw);
}

function report(paths) {
  const latest = new Map();
  const key = randomBytes(32);
  let scanned = 0;
  for (const path of paths) {
    const rows = records(readLocal(path));
    const header = rows.next().value;
    if (!header || new Set(header).size !== header.length || !required.every(x => header.includes(x))) invalid();
    const index = new Map(header.map((name, i) => [name, i]));
    for (const row of rows) {
      scanned++;
      if (row.length !== header.length) invalid();
      const get = name => row[index.get(name)] || "";
      if (!no(get("is_sandbox"))) continue;
      const store = get("store").toLowerCase();
      const number = get("renewal_number"), transaction = get("store_transaction_id");
      if (!/^[1-9]\d*$/.test(number) || empty(transaction) || !store) invalid();
      // Ephemeral, per-run deduplication. Stripe can reuse a transaction ID
      // across renewal numbers. No user identifiers are needed for any store.
      const token = createHmac("sha256", key).update(JSON.stringify([store, transaction, number])).digest("hex");
      const updated = timestamp(get("updated_at"));
      const prior = latest.get(token);
      if (prior && prior.updated > updated) continue;
      const sale = classify(get, store, number);
      // An ambiguous tie is excluded. A newer refund supersedes a paid row.
      const conflict = prior?.updated === updated &&
        (prior.sale?.group !== sale?.group || prior.sale?.kind !== sale?.kind);
      latest.set(token, { updated, sale: conflict ? null : sale });
    }
  }
  const groups = new Map();
  let count = 0;
  for (const { sale } of latest.values()) {
    if (!sale) continue;
    count++;
    const group = groups.get(sale.group) || { price: sale.price, initial: 0, trial: 0, renewal: 0, unclear: 0 };
    group[sale.kind]++;
    groups.set(sale.group, group);
  }
  const csv = ["Butikk;Butikkland;Landkilde;Plan;Valuta;Pris per betaling;Førstekjøp;Fra prøveperiode;Andre fornyelser;Fornyelser med ukjent prøvestatus;Antall betalinger;Brutto"];
  for (const [label, g] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    const total = g.initial + g.trial + g.renewal + g.unclear;
    csv.push([label, g.initial, g.trial, g.renewal, g.unclear, total, decimal(g.price * BigInt(total))].join(";"));
  }
  return { csv: csv.join("\r\n") + "\r\n", scanned, count };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const paths = process.argv.slice(2);
  if (paths.length === 1 && paths[0] === "--help") console.log(help);
  else {
    try {
      if (!paths.length) invalid();
      const { csv, scanned, count } = report(paths);
      process.stdout.write(csv);
      console.error(`Leste ${scanned} rader. Fant ${count} tellende abonnementsbetalinger for App Store, Google Play og Stripe.`);
      console.error("Kun butikkland fra RevenueCat vises. IP-estimater er utelatt. Prisene kan være anslag.");
      console.error("Brutto i kjøpsvaluta før skatt og gebyrer. Testkjøp, prøveperioder, refusjoner og uavklarte priser er utelatt.");
      console.error("Tallene gjelder eksporten. De viser verken unike kunder eller prisene som ble vist uten kjøp.");
    } catch {
      console.error("Kunne ikke lese en gyldig RevenueCat Transactions-eksport. Kjør med --help for filkrav.");
      process.exitCode = 1;
    }
  }
}
