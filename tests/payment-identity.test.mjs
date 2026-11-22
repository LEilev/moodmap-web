import test from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { resolvePaymentIdentity, hashCheckoutEmail } from "../src/lib/payment-identity.js";
import { isPremiumSubscription } from "../src/lib/payment-products.js";
import { verifyCheckout } from "../src/lib/checkout-access.js";
import { fulfillStripeEvent, SUPPORTED_STRIPE_EVENTS } from "../src/lib/stripe-fulfillment.js";
import { createCatchupHandler } from "../src/pages/api/stripe-catchup.js";
import { createStripeWebhookHandler } from "../src/pages/api/stripe-webhook.js";

const SID = "cs_test_identity_fixture_12345";
const SUB = "sub_identity_fixture";
const ORIGINAL = "original@example.test";
const ORIGINAL_ID = hashCheckoutEmail(ORIGINAL);
const copy = (value) => structuredClone(value);
const env = { STRIPE_PREMIUM_PRICE_IDS: "price_current,price_legacy", STRIPE_CATCHUP_TOKEN: "test_recovery_secret", STRIPE_WEBHOOK_SECRET: "whsec_test_fixture" };

// External Redis contract simulation, not a claim that Lua was run on live Redis.
function identityStore(initial = []) {
  const values = new Map(initial), calls = [];
  const command = async (args) => {
    calls.push(args);
    if (args[0] === "GET") return values.get(args[1]) ?? null;
    if (args[0] === "SETEX") { values.set(args[1], args[3]); return "OK"; }
    assert.equal(args[0], "EVAL");
    const [, , count, key, candidate, authoritative] = args;
    assert.equal(count, "1");
    const current = values.get(key);
    if (current && authoritative && current !== authoritative) return ["conflict", current];
    if (!current) values.set(key, candidate);
    return ["bound", values.get(key)];
  };
  return { values, calls, command };
}
function fixture() {
  const state = {
    customer: { id: "cus_identity", email: "changed@example.test", metadata: {} },
    subscription: { id: SUB, status: "active", customer: "cus_identity", metadata: {}, items: { data: [{ price: { id: "price_legacy" } }] } },
    checkout: { id: SID, mode: "subscription", status: "complete", payment_status: "paid", subscription: SUB, customer: "cus_identity", customer_details: { email: ORIGINAL }, metadata: {}, invoice: "in_identity", client_reference_id: "pk_visitor_12345" },
    invoice: { id: "in_identity", subscription: SUB, customer: "cus_identity", customer_email: "renewal@example.test", metadata: {}, billing_reason: "subscription_cycle" },
    writes: [], lists: [],
  };
  const stripe = {
    checkout: { sessions: {
      retrieve: async () => ({ ...copy(state.checkout), subscription: copy(state.subscription), customer: copy(state.customer) }),
      list: async (args) => { state.lists.push(args); return { data: state.checkout ? [copy(state.checkout)] : [], has_more: false }; },
    } },
    subscriptions: {
      retrieve: async () => ({ ...copy(state.subscription), customer: copy(state.customer) }),
      update: async (id, { metadata }) => { state.writes.push(["subscription", id, metadata]); Object.assign(state.subscription.metadata, metadata); return copy(state.subscription); },
    },
    customers: {
      retrieve: async () => copy(state.customer),
      update: async (id, { metadata }) => { state.writes.push(["customer", id, metadata]); Object.assign(state.customer.metadata, metadata); return copy(state.customer); },
    },
    invoices: {
      retrieve: async () => copy(state.invoice),
      update: async (id, { metadata }) => { state.writes.push(["invoice", id, metadata]); Object.assign(state.invoice.metadata, metadata); return copy(state.invoice); },
    },
  };
  return { state, stripe };
}
function event(state, type = "invoice.paid", id = "evt_identity_fixture") {
  const object = type.startsWith("checkout.") ? state.checkout : type.startsWith("customer.subscription.") ? state.subscription : type === "charge.refunded" ? { id: "ch_identity", invoice: state.invoice.id } : state.invoice;
  return { id, type, data: { object: copy(object) } };
}
function eventStore() {
  const done = new Set(), locks = new Map(), calls = [];
  return { done, locks, calls,
    async acquire(id) { calls.push(["acquire", id]); if (done.has(id)) return { state: "processed" }; if (locks.has(id)) return { state: "busy" }; locks.set(id, "owner"); return { state: "acquired", token: "owner" }; },
    async complete(id, token) { assert.equal(locks.get(id), token); done.add(id); locks.delete(id); calls.push(["complete", id]); },
    async release(id, token) { if (locks.get(id) === token) locks.delete(id); },
  };
}
function response() {
  return { statusCode: 200, headers: {}, body: null, setHeader(key, value) { this.headers[key] = value; return this; }, status(value) { this.statusCode = value; return this; }, json(value) { this.body = value; return this; }, end() { return this; } };
}
const recoveryRequest = () => ({ method: "POST", headers: { authorization: `Bearer ${env.STRIPE_CATCHUP_TOKEN}` }, query: {}, body: {} });
function webhookRequest() { const req = Readable.from([Buffer.from("signed fixture")]); req.method = "POST"; req.headers = { "stripe-signature": "fixture" }; return req; }

test("invoice-first fulfillment and checkout verification use the same original identity after email changes", async () => {
  const { state, stripe } = fixture(); const store = identityStore(); const synced = [];
  await fulfillStripeEvent(event(state), { stripe, command: store.command, env, sync: async (value) => { synced.push(value); return true; } });
  const verified = await verifyCheckout(SID, { stripe, command: store.command, env });
  assert.equal(verified.userId, ORIGINAL_ID);
  assert.equal(synced[0].appUserId, ORIGINAL_ID);
  assert.equal(state.subscription.metadata.app_user_id, ORIGINAL_ID);
  assert.equal(store.values.get(`stripe:identity:v1:${SUB}`), ORIGINAL_ID);
  assert.equal(state.invoice.metadata.ref_code, "pk_visitor_12345");
});

test("an established opaque legacy RevenueCat ID is preserved without rehashing or a new checkout lookup", async () => {
  const { state, stripe } = fixture(); state.subscription.metadata.app_user_id = "legacy-user:keep-this-id";
  const result = await resolvePaymentIdentity({ stripe, subscription: state.subscription, command: identityStore().command });
  assert.equal(result.userId, "legacy-user:keep-this-id");
  assert.equal(state.lists.length, 0); assert.equal(state.writes.length, 0);
});

test("an existing durable identity wins a parallel first-binding race", async () => {
  const { state, stripe } = fixture();
  const command = async (args) => args[0] === "GET" ? null : ["bound", "legacy-race-winner"];
  const result = await resolvePaymentIdentity({ stripe, subscription: state.subscription, command });
  assert.equal(result.userId, "legacy-race-winner");
  assert.equal(state.subscription.metadata.app_user_id, "legacy-race-winner");
});

test("conflicting established identities stop before Stripe metadata or RevenueCat can be reassigned", async () => {
  const { state, stripe } = fixture(); state.subscription.metadata.app_user_id = "stripe-established-id";
  const store = identityStore([[`stripe:identity:v1:${SUB}`, "previous-bound-id"]]); let synced = 0;
  await assert.rejects(fulfillStripeEvent(event(state), { stripe, command: store.command, env, sync: async () => { synced++; return true; } }), { code: "payment_identity_conflict" });
  assert.equal(synced, 0); assert.equal(state.writes.length, 0);
  assert.equal(store.values.get(`stripe:identity:v1:${SUB}`), "previous-bound-id");
});

test("a failed required metadata write retains the identity binding for a safe retry", async () => {
  const { state, stripe } = fixture(); const store = identityStore(); const update = stripe.subscriptions.update;
  stripe.subscriptions.update = async () => { throw new Error("temporary Stripe failure"); };
  await assert.rejects(resolvePaymentIdentity({ stripe, subscription: state.subscription, command: store.command }), { code: "payment_identity_persistence_failed" });
  assert.equal(store.values.get(`stripe:identity:v1:${SUB}`), ORIGINAL_ID);
  state.customer.email = "changed-again@example.test"; state.checkout = null;
  stripe.subscriptions.update = update;
  const result = await resolvePaymentIdentity({ stripe, subscription: state.subscription, command: store.command });
  assert.equal(result.userId, ORIGINAL_ID); assert.equal(state.subscription.metadata.app_user_id, ORIGINAL_ID);
});

test("a renewal and mutable Customer email are not sufficient to invent an unbound historical identity", async () => {
  const { state, stripe } = fixture(); state.checkout = null; const store = identityStore();
  await assert.rejects(resolvePaymentIdentity({ stripe, subscription: state.subscription, invoice: state.invoice, command: store.command }), { code: "payment_identity_unavailable" });
  assert.equal(state.writes.length, 0); assert.equal(store.values.size, 0);
});

test("initial invoice evidence preserves legacy subscriptions that were not created with Checkout", async () => {
  const { state, stripe } = fixture(); state.checkout = null;
  state.invoice.billing_reason = "subscription_create"; state.invoice.customer_email = ORIGINAL;
  const result = await resolvePaymentIdentity({ stripe, subscription: state.subscription, invoice: state.invoice, command: identityStore().command });
  assert.equal(result.userId, ORIGINAL_ID);
});

test("product filtering consistently accepts listed historical prices and preserves empty-list compatibility", async () => {
  const { state, stripe } = fixture();
  assert.equal(isPremiumSubscription(state.subscription, env), true);
  assert.equal(isPremiumSubscription(state.subscription, {}), true);
  const unrelatedEnv = { ...env, STRIPE_PREMIUM_PRICE_IDS: "price_unrelated" }; let io = 0;
  const outcome = await fulfillStripeEvent(event(state), { stripe, env: unrelatedEnv, command: async () => { io++; }, sync: async () => { io++; } });
  assert.equal(outcome.reason, "unrelated_product"); assert.equal(io, 0); assert.equal(state.writes.length, 0);
  await assert.rejects(verifyCheckout(SID, { stripe, env: unrelatedEnv, command: async () => { io++; } }), { code: "invalid_product" });
  assert.equal(io, 0);
});

test("invoice-created and finalized deliveries are acknowledged without payment-store or provider work", async () => {
  const { state } = fixture(); let io = 0;
  for (const type of ["invoice.created", "invoice.finalized"]) {
    assert.equal(SUPPORTED_STRIPE_EVENTS.has(type), false);
    const handler = createStripeWebhookHandler({ env, getStripe: () => ({ webhooks: { constructEvent: () => event(state, type) } }), store: { acquire: async () => { io++; } }, fulfill: async () => { io++; } });
    const res = response(); await handler(webhookRequest(), res);
    assert.equal(res.statusCode, 200); assert.equal(res.body.ignored, true);
  }
  assert.equal(io, 0);
});

test("recovery completes the same identity and attribution fulfillment before deduplicating the live event", async () => {
  const { state, stripe } = fixture(); const billingEvent = event(state); const identities = identityStore(); const events = eventStore(); let syncs = 0;
  stripe.events = { list: async (args) => {
    assert.ok(args.types.includes("charge.refunded")); assert.ok(args.types.includes("customer.subscription.deleted"));
    assert.equal(args.types.includes("invoice.created"), false);
    return { data: [billingEvent], has_more: false };
  } };
  const handler = createCatchupHandler({ env, getStripe: () => stripe, store: events, command: identities.command, sync: async () => { syncs++; return true; } });
  const res = response(); await handler(recoveryRequest(), res);
  assert.equal(res.statusCode, 200); assert.equal(res.body.synced, 1); assert.equal(events.done.has(billingEvent.id), true);
  assert.equal(state.subscription.metadata.app_user_id, ORIGINAL_ID); assert.equal(state.subscription.metadata.ref_code, "pk_visitor_12345");
  assert.equal(state.invoice.metadata.ref_code, "pk_visitor_12345");
  stripe.webhooks = { constructEvent: () => billingEvent };
  const webhook = createStripeWebhookHandler({ env, getStripe: () => stripe, store: events, fulfill: async () => { throw new Error("Already fully processed"); } });
  const duplicate = response(); await webhook(webhookRequest(), duplicate);
  assert.equal(duplicate.body.deduped, true); assert.equal(syncs, 1);
});

test("failed recovery does not mark the shared event complete and a retry uses its preserved identity", async () => {
  const { state, stripe } = fixture(); const billingEvent = event(state); const identities = identityStore(); const events = eventStore(); let attempts = 0;
  stripe.events = { list: async () => ({ data: [billingEvent], has_more: false }) };
  const handler = createCatchupHandler({ env, getStripe: () => stripe, store: events, command: identities.command, sync: async ({ appUserId }) => { assert.equal(appUserId, ORIGINAL_ID); return ++attempts > 1; } });
  const first = response(); await handler(recoveryRequest(), first);
  assert.equal(first.statusCode, 503); assert.equal(events.done.size, 0); assert.equal(events.locks.size, 0);
  state.customer.email = "later@example.test";
  const retry = response(); await handler(recoveryRequest(), retry);
  assert.equal(retry.statusCode, 200); assert.equal(events.done.size, 1); assert.equal(attempts, 2);
});

test("stale subscription events read the current identity and do not create a metadata feedback loop", async () => {
  const { state, stripe } = fixture(); const stale = event(state, "customer.subscription.updated");
  state.subscription.metadata = { app_user_id: "already-established", ref_code: "pk_visitor_12345" };
  const synced = [];
  await fulfillStripeEvent(stale, { stripe, command: identityStore().command, env, sync: async (value) => { synced.push(value); return true; } });
  assert.equal(synced[0].appUserId, "already-established");
  assert.equal(state.writes.some(([kind]) => kind === "subscription"), false);
});

test("optional attribution failures are reported after access synchronization without changing identity", async () => {
  const { state, stripe } = fixture(); const identities = identityStore(); let synced = false;
  stripe.invoices.update = async () => { assert.equal(synced, true); throw new Error("optional metadata unavailable"); };
  const result = await fulfillStripeEvent(event(state), { stripe, command: identities.command, env, sync: async () => { synced = true; return true; } });
  assert.equal(result.synced, true); assert.equal(result.attributionPending, true);
  assert.equal(state.subscription.metadata.app_user_id, ORIGINAL_ID);
});

test("a synchronous optional-provider error cannot turn confirmed access into a retry loop", async () => {
  const { state, stripe } = fixture(); let synced = false;
  stripe.customers.update = () => { throw new Error("optional provider rejected arguments"); };
  const result = await fulfillStripeEvent(event(state), { stripe, command: identityStore().command, env, sync: async () => { synced = true; return true; } });
  assert.equal(synced, true); assert.equal(result.synced, true); assert.equal(result.attributionPending, true);
});

test("a refund resynchronizes the same bound subscription without treating the call as proof of revocation", async () => {
  const { state, stripe } = fixture(); state.subscription.metadata.app_user_id = "existing-refund-owner"; const calls = [];
  await fulfillStripeEvent(event(state, "charge.refunded"), { stripe, command: identityStore().command, env, sync: async (value) => { calls.push(value); return true; } });
  assert.deepEqual(calls, [{ appUserId: "existing-refund-owner", fetchToken: SUB }]);
});
