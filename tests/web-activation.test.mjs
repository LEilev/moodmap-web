import test from "node:test";
import assert from "node:assert/strict";
import { createActivationToken, verifyActivationToken } from "../src/lib/activation-token.js";
import { activationDigest, claimActivation } from "../src/lib/activation-claims.js";
import { buildActivationLink } from "../src/lib/universal-link.js";
import { CheckoutError } from "../src/lib/checkout-access.js";
import { createRedemptionHandler } from "../src/pages/api/redeem-web-purchase.js";
import { createRecoveryHandler, RECOVERY_MESSAGE } from "../src/pages/api/recover-web-purchase.js";
import { findRecoveryCheckout, prepareRecoveryDelivery } from "../src/lib/web-purchase-recovery.js";
import { loadJsx } from "./helpers/load-jsx.mjs";

const NOW = 1800000000000;
const SID = "cs_test_web_activation_fixture_12345";
const UID = "existing_revenuecat_identity";
const RID = "request_012345678901234567890";
const ENV = { STRIPE_SECRET_KEY: "sk_test_local_fixture_never_valid_0123456789", RESEND_API_KEY: "re_test_local_fixture", NODE_ENV: "production" };
const proof = () => createActivationToken(UID, SID, NOW / 1000 + 600, { env: ENV, now: NOW });
const checkout = () => ({ sessionId: SID, userId: UID, email: "buyer@example.com", subscription: { id: "sub_local" }, session: { customer: { id: "cus_local", email: "buyer@example.com" } } });
const response = () => ({ statusCode: 200, headers: {}, body: null,
  setHeader(key, value) { this.headers[key] = value; return this; }, status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; }, end() { return this; } });
const request = (body, headers = {}) => ({ method: "POST", body, headers: { "content-type": "application/json", ...headers }, socket: { remoteAddress: "127.0.0.1" } });
function memoryClaims() {
  const bindings = new Map();
  return async (credential, requestId) => {
    if (bindings.has(credential)) return bindings.get(credential) === requestId ? "replayed" : "used";
    bindings.set(credential, requestId); return "claimed";
  };
}
function eventStore() {
  const done = new Set(), locks = new Map();
  return { done, locks,
    async acquire(id) { if (done.has(id)) return { state: "processed" }; if (locks.has(id)) return { state: "busy" }; locks.set(id, "lease"); return { state: "acquired", token: "lease" }; },
    async complete(id, token) { assert.equal(locks.get(id), token); locks.delete(id); done.add(id); },
    async release(id, token) { if (locks.get(id) === token) locks.delete(id); },
  };
}
const redemption = (options = {}) => createRedemptionHandler({ env: ENV, now: () => NOW,
  verify: async () => checkout(), sync: async () => true, limit: async () => true, claim: memoryClaims(), ...options });

test("activation credentials hide purchase identifiers and require the server-only key", () => {
  const token = proof();
  assert.equal(verifyActivationToken(token, { env: ENV, now: NOW }).u, UID);
  assert.equal(verifyActivationToken(token, { env: ENV, now: NOW }).s, SID);
  assert.ok(!Buffer.from(token.split(".")[1], "base64url").includes(Buffer.from(SID)));
  assert.ok(!Buffer.from(token.split(".")[1], "base64url").includes(Buffer.from(UID)));
  assert.equal(verifyActivationToken(token, { env: { HMAC_SECRET: ENV.STRIPE_SECRET_KEY }, now: NOW }), null);
  assert.equal(verifyActivationToken(token, { env: { STRIPE_SECRET_KEY: "another_secret" }, now: NOW }), null);
});
test("activation proof rejects tampering, expiry, future issuance and oversized tokens", () => {
  const token = proof();
  for (const bad of [token.slice(0, -1), `${token}00`, token.replace(/^v2/, "v1"), "x".repeat(3000), null]) {
    assert.equal(verifyActivationToken(bad, { env: ENV, now: NOW }), null);
  }
  assert.equal(verifyActivationToken(token, { env: ENV, now: NOW + 600000 }), null);
  assert.equal(verifyActivationToken(token, { env: ENV, now: NOW - 31000 }), null);
});
test("retrying one email delivery preserves the credential; separate deliveries get distinct credentials", () => {
  const options = { env: ENV, now: NOW, idempotencyKey: "server-owned-delivery-key" };
  const first = createActivationToken(UID, SID, NOW / 1000 + 86400, options);
  assert.equal(createActivationToken(UID, SID, NOW / 1000 + 86400, options), first);
  assert.notEqual(createActivationToken(UID, SID, NOW / 1000 + 86400, { ...options, idempotencyKey: "another-delivery" }), first);
  assert.notEqual(proof(), proof());
  assert.throws(() => createActivationToken(UID, SID, NOW / 1000 + 86401, options), /Invalid activation/);
});
test("new activation links can be issued without the historical client HMAC", () => {
  const original = process.env.HMAC_SECRET; delete process.env.HMAC_SECRET;
  try {
    const link = new URL(buildActivationLink(UID, SID, NOW / 1000 + 600, { env: ENV, now: NOW }));
    assert.equal(link.origin, "https://moodmap-app.com");
    assert.equal(verifyActivationToken(link.searchParams.get("token"), { env: ENV, now: NOW }).s, SID);
    assert.equal(link.searchParams.has("u"), false); assert.equal(link.searchParams.has("s"), false);
  } finally { if (original !== undefined) process.env.HMAC_SECRET = original; }
});
test("browser handoff keeps matching legacy fields without allowing an invalid token to downgrade", async () => {
  const keys = ["WEB_ACTIVATION_SECRET", "HMAC_SECRET"];
  const previous = keys.map((key) => process.env[key]);
  process.env.WEB_ACTIVATION_SECRET = "server_activation_key_for_browser_fixture_123456789";
  process.env.HMAC_SECRET = "historical_hmac_fixture_12345678901234567890123456789";
  try {
    const { default: ActivatePage } = await loadJsx("src/app/activate/page.js");
    const exp = Math.floor(Date.now() / 1000) + 600;
    const params = Object.fromEntries(new URL(buildActivationLink(UID, SID, exp)).searchParams);
    const matching = await ActivatePage({ searchParams: Promise.resolve(params) });
    assert.deepEqual(matching.props.activation, params);
    const other = Object.fromEntries(new URL(buildActivationLink("other_identity", SID, exp)).searchParams);
    const mismatched = await ActivatePage({ searchParams: { ...other, token: params.token } });
    assert.deepEqual(mismatched.props.activation, { token: params.token });
    const invalid = await ActivatePage({ searchParams: { ...params, token: "invalid" } });
    assert.equal(invalid.props.activation, null);
    const { token: _token, ...legacy } = params;
    assert.deepEqual((await ActivatePage({ searchParams: legacy })).props.activation, legacy);
  } finally {
    keys.forEach((key, index) => { if (previous[index] === undefined) delete process.env[key]; else process.env[key] = previous[index]; });
  }
});
test("claim storage receives only hashes and rejects unknown store results", async () => {
  const calls = [];
  const token = proof();
  assert.equal(await claimActivation(token, RID, NOW / 1000 + 600, { now: NOW, command: async (args) => { calls.push(args); return "claimed"; } }), "claimed");
  assert.equal(calls[0][0], "EVAL"); assert.equal(calls[0][2], "1");
  assert.equal(calls[0][3], `web-activation:v2:${activationDigest(token)}`);
  assert.equal(calls[0][4], activationDigest(RID)); assert.equal(calls[0][5], "600");
  assert.ok(!JSON.stringify(calls).includes(SID));
  await assert.rejects(claimActivation(token, RID, NOW / 1000 + 600, { now: NOW, command: async () => null }), /unavailable/);
  assert.equal(await claimActivation(token, RID, NOW / 1000, { now: NOW, command: async () => { throw new Error("must not access Redis"); } }), "expired");
});
test("invalid credentials and missing request IDs cause no purchase or entitlement I/O", async () => {
  let touched = 0;
  const handler = redemption({ verify: async () => { touched++; }, sync: async () => { touched++; } });
  const missing = response(); await handler(request({ token: proof() }), missing);
  assert.equal(missing.statusCode, 400);
  const forged = response(); await handler(request({ token: "invalid", requestId: RID }), forged);
  assert.equal(forged.statusCode, 401); assert.equal(touched, 0);
});
test("payment and identity are reverified before any token is consumed", async () => {
  let consumed = 0;
  const unpaid = redemption({ verify: async () => { throw new CheckoutError("payment_pending", 409); }, claim: async () => { consumed++; } });
  const res = response(); await unpaid(request({ token: proof(), requestId: RID }), res);
  assert.equal(res.statusCode, 409); assert.equal(res.body.code, "payment_pending");
  const mismatch = redemption({ verify: async () => ({ ...checkout(), userId: "other_user" }), claim: async () => { consumed++; } });
  const wrong = response(); await mismatch(request({ token: proof(), requestId: RID }), wrong);
  assert.equal(wrong.statusCode, 403); assert.equal(consumed, 0);
});
test("a failed RevenueCat import can retry the same claim and cannot be claimed by another client", async () => {
  const claim = memoryClaims(); let imports = 0;
  const handler = redemption({ claim, sync: async (args) => { assert.deepEqual(args, { appUserId: UID, fetchToken: "sub_local" }); return ++imports > 1; } });
  const body = { token: proof(), requestId: RID };
  const failed = response(); await handler(request(body), failed);
  assert.equal(failed.statusCode, 503); assert.equal(failed.body.code, "activation_pending");
  const another = response(); await handler(request({ ...body, requestId: "other_request_0123456789012345" }), another);
  assert.equal(another.statusCode, 409); assert.equal(imports, 1);
  const retry = response(); await handler(request(body), retry);
  assert.equal(retry.statusCode, 200); assert.deepEqual(retry.body, { ok: true, userId: UID });
  assert.equal("premium" in retry.body, false); assert.equal("email" in retry.body, false);
});
test("concurrent claims from separate clients produce only one successful owner", async () => {
  const handler = redemption(); const token = proof(); const one = response(), two = response();
  await Promise.all([handler(request({ token, requestId: RID }), one), handler(request({ token, requestId: "different_01234567890123456789" }), two)]);
  assert.deepEqual([one.statusCode, two.statusCode].sort(), [200, 409]);
});
test("legacy credentials still require a paid purchase belonging to the same identity", async () => {
  let calls = 0;
  const handler = redemption({ verifyLegacy: () => true, verify: async (id) => { calls++; assert.equal(id, SID); return { ...checkout(), userId: "not_the_claimed_user" }; } });
  const res = response();
  await handler(request({ sessionId: SID, userId: UID, exp: NOW / 1000 + 600, sig: "legacy", requestId: RID }), res);
  assert.equal(calls, 1); assert.equal(res.statusCode, 403);
});
test("token quota failures do not verify or synchronize a purchase", async () => {
  const handler = redemption({ limit: async () => false, verify: async () => { throw new Error("must not verify"); } });
  const res = response(); await handler(request({ token: proof(), requestId: RID }), res);
  assert.equal(res.statusCode, 429); assert.equal(res.headers["Cache-Control"], "private, no-store");
});

const recovery = (options = {}) => createRecoveryHandler({ env: ENV, now: () => NOW, getStripe: () => ({}), find: async () => checkout(),
  limit: async () => true, prepare: async () => ({ limited: false, issuedAt: NOW / 1000 }), store: eventStore(), makeLink: () => "https://moodmap-app.com/activate?token=server_only", send: async () => true, ...options });
test("recovery never returns whether an email owns a subscription or exposes an activation link", async () => {
  const matched = response(), missing = response();
  await recovery()(request({ requestId: RID, email: "buyer@example.com" }), matched);
  await recovery({ find: async () => null })(request({ requestId: RID, email: "missing@example.com" }), missing);
  assert.deepEqual(matched.body, { ok: true, message: RECOVERY_MESSAGE });
  assert.deepEqual(matched.body, missing.body);
  assert.ok(!JSON.stringify(matched.body).includes("activate?"));
});
test("recovery rejects foreign origins, form posts and invalid emails before lookup", async () => {
  let lookups = 0; const handler = recovery({ find: async () => { lookups++; return checkout(); } });
  for (const [body, headers, status] of [
    [{ email: "buyer@example.com" }, { origin: "https://foreign.example" }, 403],
    [{ email: "buyer@example.com" }, { "content-type": "application/x-www-form-urlencoded" }, 415],
    [{ email: "invalid" }, {}, 400],
  ]) { const res = response(); await handler(request({ requestId: RID, ...body }, headers), res); assert.equal(res.statusCode, status); }
  assert.equal(lookups, 0);
});
test("recovery sends only to the verified address and deduplicates a repeated delivery", async () => {
  const sends = []; const store = eventStore();
  const handler = recovery({ store, send: async (mail) => { sends.push(mail); return true; } });
  await handler(request({ requestId: RID, email: "Buyer@example.com", link: "https://foreign.example" }), response());
  await handler(request({ requestId: RID, email: "buyer@example.com" }), response());
  assert.equal(sends.length, 1); assert.equal(sends[0].email, "buyer@example.com");
  assert.match(sends[0].link, /^https:\/\/moodmap-app\.com\/activate/);
  assert.match(sends[0].deliveryId, /^moodmap-recovery\/[a-f0-9]{64}$/);
  const mismatch = recovery({ find: async () => ({ ...checkout(), email: "someone_else@example.com" }), send: async () => { throw new Error("must not send"); } });
  assert.equal((await (async () => { const res = response(); await mismatch(request({ requestId: RID, email: "buyer@example.com" }), res); return res; })()).statusCode, 200);
});
test("mail delivery failure releases recovery lease and retries with identical credentials", async () => {
  const links = [], mails = []; const store = eventStore();
  const handler = recovery({ store,
    makeLink: (u, s, exp, options) => { const link = buildActivationLink(u, s, exp, options); links.push(link); return link; },
    send: async (mail) => { mails.push(mail); return mails.length > 1; } });
  const first = response(); await handler(request({ requestId: RID, email: "buyer@example.com" }), first);
  assert.equal(first.statusCode, 503); assert.equal(store.done.size, 0); assert.equal(store.locks.size, 0);
  const second = response(); await handler(request({ requestId: RID, email: "buyer@example.com" }), second);
  assert.equal(second.statusCode, 200); assert.equal(store.done.size, 1); assert.equal(links[0], links[1]);
});
test("a concurrent recovery retry stays retryable until the first delivery succeeds", async () => {
  const store = eventStore(); let finishSend; let startedSend;
  const started = new Promise((resolve) => { startedSend = resolve; });
  const handler = recovery({ store, send: async () => { startedSend(); return new Promise((resolve) => { finishSend = resolve; }); } });
  const first = response(); const pending = handler(request({ requestId: RID, email: "buyer@example.com" }), first);
  await started;
  const second = response(); await handler(request({ requestId: RID, email: "buyer@example.com" }), second);
  assert.equal(second.statusCode, 503); assert.equal(second.headers["Retry-After"], "5");
  assert.equal(second.body.ok, false);
  finishSend(true); await pending;
  assert.equal(first.statusCode, 200);
  const after = response(); await handler(request({ requestId: RID, email: "buyer@example.com" }), after);
  assert.equal(after.statusCode, 200); assert.equal(store.done.size, 1);
});
test("an explicit new recovery request immediately issues a different activation token", async () => {
  const mails = []; const handler = recovery({ makeLink: buildActivationLink, send: async (mail) => { mails.push(mail); return true; } });
  await handler(request({ requestId: RID, email: "buyer@example.com" }), response());
  await handler(request({ requestId: "new_device_request_01234567890", email: "buyer@example.com" }), response());
  assert.equal(mails.length, 2); assert.notEqual(mails[0].deliveryId, mails[1].deliveryId);
  const tokens = mails.map((mail) => new URL(mail.link).searchParams.get("token"));
  assert.notEqual(tokens[0], tokens[1]);
  for (const token of tokens) assert.equal(verifyActivationToken(token, { env: ENV, now: NOW }).u, UID);
});
test("recovery issuance retains the stored time for retries and fails closed on malformed storage", async () => {
  const deliveryId = activationDigest("delivery"); const recipientKey = activationDigest("buyer@example.com");
  let command;
  const replay = await prepareRecoveryDelivery(deliveryId, recipientKey, { now: NOW + 60000, command: async (args) => { command = args; return ["existing", String(NOW / 1000)]; } });
  assert.deepEqual(replay, { limited: false, issuedAt: NOW / 1000 });
  assert.equal(command[0], "EVAL"); assert.equal(command[2], "2");
  assert.deepEqual(command.slice(3, 5), [`web-recovery:issued:${deliveryId}`, `web-recovery:quota:${recipientKey}`]);
  assert.equal(command[5], String(NOW / 1000 + 60));
  assert.deepEqual(await prepareRecoveryDelivery(deliveryId, recipientKey, { now: NOW, command: async () => ["limited", "0"] }), { limited: true });
  for (const result of [null, [], ["unknown", String(NOW / 1000)], ["existing", "invalid"], ["created", String(NOW / 1000 + 31)], ["existing", String(NOW / 1000 - 86400)]]) {
    await assert.rejects(prepareRecoveryDelivery(deliveryId, recipientKey, { now: NOW, command: async () => result }), /unavailable/);
  }
});
test("email quota returns the same neutral acknowledgement without mail", async () => {
  const handler = recovery({ prepare: async () => ({ limited: true }), send: async () => { throw new Error("must not send"); } });
  const res = response(); await handler(request({ requestId: RID, email: "buyer@example.com" }), res);
  assert.deepEqual(res.body, { ok: true, message: RECOVERY_MESSAGE });
});
test("recovery lookup supports historical email casing and rejects approximate search matches", async () => {
  const lookedUp = []; const verified = [];
  const stripe = {
    customers: { list: async () => ({ data: [], has_more: false }), search: async ({ query }) => {
      assert.equal(query, 'email:"buyer@example.com"');
      return { data: [{ id: "cus_wrong", email: "buyer@example.com.extra" }, { id: "cus_right", email: "Buyer@Example.COM" }], has_more: false };
    } },
    subscriptions: { list: async ({ customer }) => { lookedUp.push(customer); return { data: [{ id: "sub_local" }], has_more: false }; } },
    checkout: { sessions: { list: async ({ subscription }) => { assert.equal(subscription, "sub_local"); return { data: [{ id: SID, mode: "subscription", status: "complete" }] }; } } },
  };
  const found = await findRecoveryCheckout("buyer@example.com", { stripe, verify: async (id) => { verified.push(id); return checkout(); } });
  assert.equal(found.userId, UID); assert.deepEqual(lookedUp, ["cus_right"]); assert.deepEqual(verified, [SID]);
});
test("a stale Stripe search result cannot deliver a claim after the registered email changed", async () => {
  const stripe = {
    customers: { list: async () => ({ data: [{ id: "cus_local", email: "buyer@example.com" }] }), search: async () => ({ data: [] }) },
    subscriptions: { list: async () => ({ data: [{ id: "sub_local" }] }) },
    checkout: { sessions: { list: async () => ({ data: [{ id: SID, mode: "subscription", status: "complete" }] }) } },
  };
  const found = await findRecoveryCheckout("buyer@example.com", { stripe, verify: async () => ({ ...checkout(), email: "buyer@example.com", session: { customer: { email: "new@example.com" } } }) });
  assert.equal(found, null);
});
test("a slow purchase verification cannot return recovery access after the lookup deadline", async () => {
  let clock = NOW;
  const stripe = {
    customers: { list: async () => ({ data: [{ id: "cus_local", email: "buyer@example.com" }] }), search: async () => ({ data: [] }) },
    subscriptions: { list: async () => ({ data: [{ id: "sub_local" }] }) },
    checkout: { sessions: { list: async () => ({ data: [{ id: SID, mode: "subscription", status: "complete" }] }) } },
  };
  await assert.rejects(findRecoveryCheckout("buyer@example.com", { stripe, now: () => clock, verify: async () => { clock += 20001; return checkout(); } }), /timed out/);
});
