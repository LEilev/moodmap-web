import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../scripts/report-store-markets.mjs", import.meta.url));
const base = {
  store: "play_store", store_transaction_id: "private-order", renewal_number: "1",
  updated_at: "2026-01-02 9:15:15.123", is_auto_renewable: "TRUE", ownership_type: "PURCHASED",
  is_trial_period: "false", is_trial_conversion: "FALSE", is_sandbox: "FALSE", refunded_at: "",
  purchased_currency: "NOK", price_in_purchased_currency: "365.0000", purchase_price_in_purchased_currency: "365",
  country: "NO", country_source: "from_sdk", product_duration: "P1Y", start_time: "2026-01-01 08:15:00",
  end_time: "2027-01-01 08:15:00", rc_original_app_user_id: "private-customer",
  custom_subscriber_attributes: '{"contact":"private-user@example.org",\n"other": "private-detail"}',
};
const quote = x => '"' + x.replaceAll('"', '""') + '"';
function csv(overrides, omit = []) {
  const columns = Object.keys(base).filter(k => !omit.includes(k));
  return "\uFEFF" + [columns.join(","), ...overrides.map((row, n) => {
    const data = { ...base, store_transaction_id: "private-order-" + n, ...row };
    return columns.map(k => quote(data[k])).join(",");
  })].join("\r\n");
}
function run(t, ...files) {
  const dir = mkdtempSync(join(tmpdir(), "private-store-input-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const paths = files.map((body, n) => {
    const name = join(dir, "private-" + n + (Buffer.isBuffer(body) ? ".csv.gz" : ".csv"));
    writeFileSync(name, body);
    return name;
  });
  const result = spawnSync(process.execPath, [script, ...paths], { encoding: "utf8", cwd: dir });
  assert.doesNotMatch(result.stdout + result.stderr, /private|example.org|subscriber|stack|Error:/i);
  assert.equal(readdirSync(dir).length, files.length);
  return result;
}

test("Gzip, BOM, quoted attributes and separate payment stages at an identical price", t => {
  const out = run(t, gzipSync(csv([{}, { renewal_number: "2", is_trial_conversion: "true" },
    { renewal_number: "3" }, { renewal_number: "4", is_trial_conversion: "" }])));
  assert.equal(out.status, 0);
  assert.match(out.stdout, /play_store;NO;butikk;år;NOK;365;1;1;1;1;4;1460/);
  assert.match(out.stderr, /4 tellende/);
});

test("No sandbox, ambiguous flags, trials, family access, invalidated sales, refunds or unpriced products", t => {
  const out = run(t, csv([{ is_sandbox: "true" }, { is_sandbox: "" }, { is_trial_period: "true" },
    { is_trial_period: "UNKNOWN" }, { ownership_type: "FAMILY_SHARED" }, { is_auto_renewable: "false" },
    { store: "promotional" }, { refunded_at: "2026-02-01 08:00:00" }, { price_in_purchased_currency: "364.99" },
    { purchase_price_in_purchased_currency: "" }, { purchased_currency: "XXX" }, { end_time: "2025-10-10 00:00:00" },
    { purchase_price_in_purchased_currency: "0", price_in_purchased_currency: "0" }]));
  assert.equal(out.status, 0);
  assert.equal(out.stdout.trim().split("\n").length, 1);
  assert.match(out.stderr, /0 tellende/);
});

test("Country estimates never become store evidence. Prices are grouped and summed exactly in the original currency", t => {
  const sale = { country_source: "estimated", country: "FR", purchased_currency: "EUR",
    product_duration: "P1M", price_in_purchased_currency: "0.1000", purchase_price_in_purchased_currency: "0.1" };
  const out = run(t, csv([sale, sale, sale, { country: "=private", store: "app_store" }]));
  assert.equal(out.status, 0);
  assert.match(out.stdout, /play_store;ukjent;estimat utelatt;måned;EUR;0,1;3;0;0;0;3;0,3/);
  assert.match(out.stdout, /app_store;ukjent;ukjent;år;NOK;365/);
  assert.doesNotMatch(out.stdout, /FR/);
});

test("No inference from locale, currency or product identifier when market or duration columns are absent", t => {
  const out = run(t, csv([{ renewal_number: "2" }], ["country_source", "product_duration", "is_trial_conversion"]));
  assert.equal(out.status, 0);
  assert.match(out.stdout, /play_store;ukjent;ukjent;annen\/ukjent;NOK;365;0;0;0;1;1;365/);
});

test("Overlapping exports keep only the latest state and distinguish repeated Stripe payment IDs", t => {
  const original = { store: "stripe", store_transaction_id: "private-shared" };
  const renewal = { ...original, renewal_number: "2" };
  const refund = { ...original, updated_at: "2026-01-02 10:15:15.001", refunded_at: "2026-01-02 10:15:15" };
  const prior = csv([original, renewal]);
  const out = run(t, csv([refund, renewal]), gzipSync(prior), prior);
  assert.equal(out.status, 0);
  assert.match(out.stdout, /stripe;NO;butikk;år;NOK;365;0;0;1;0;1;365/);
  assert.match(out.stderr, /1 tellende/);
});

test("Conflicting snapshots with the same modification time fail closed", t => {
  const out = run(t, csv([{}]), csv([{ refunded_at: "2026-01-02 09:00:00" }]), csv([{}]));
  assert.equal(out.status, 0);
  assert.match(out.stderr, /0 tellende/);
});

test("Bad CSV, missing mandatory columns or invalid timestamps never emit partial results or source diagnostics", t => {
  for (const bad of [csv([{}]) + '\n"private-broken', csv([{}], ["is_sandbox"]),
    csv([{ updated_at: "private-invalid" }]), "private-error,invalid", Buffer.from([31, 139, 0])]) {
    const out = run(t, csv([{}]), bad);
    assert.equal(out.status, 1);
    assert.equal(out.stdout, "");
    assert.match(out.stderr, /gyldig RevenueCat/);
  }
});
