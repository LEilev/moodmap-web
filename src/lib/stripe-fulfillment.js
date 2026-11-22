import { stripeId, subscriptionIdFor } from "./stripe-client.js";
import { paymentRedis } from "./payment-redis.js";
import { rcSync } from "./rcSync.js";
import { findSubscriptionCheckout, resolvePaymentIdentity } from "./payment-identity.js";
import { isPremiumSubscription } from "./payment-products.js";

// invoice.created/finalized do not provision access. Acknowledge them without
// Redis or metadata work so an optional attribution failure cannot delay billing.
export const SUPPORTED_STRIPE_EVENTS = new Set([
  "checkout.session.completed", "checkout.session.async_payment_succeeded",
  "invoice.paid", "invoice.payment_succeeded", "invoice.payment_action_required", "invoice.payment_failed",
  "customer.subscription.updated", "customer.subscription.deleted", "charge.refunded",
]);

const metadataValue = (object, key) => typeof object?.metadata?.[key] === "string" ? object.metadata[key].trim() : "";
const validRef = (value) => typeof value === "string" && value !== "default" && /^[A-Za-z0-9_-]{1,256}$/.test(value);
const validSlug = (value) => typeof value === "string" && /^[A-Za-z0-9_-]{1,32}$/.test(value);
async function optionalHint(key, command) {
  if (!key) return null;
  try {
    const value = await command(["GET", key]);
    return typeof value === "string" ? JSON.parse(value) : value;
  } catch { return null; }
}

function metadataChanges(object, metadata) {
  return Object.fromEntries(Object.entries(metadata).filter(([key, value]) => object?.metadata?.[key] !== value));
}

async function preserveAttribution({ stripe, command, event, subscription, session, invoice, customer, userId }) {
  const subscriptionId = stripeId(subscription);
  const invoiceId = stripeId(invoice) || stripeId(session?.invoice);
  let pending = false;
  let source = session;
  let candidateRef = metadataValue(source, "ref_code") || source?.client_reference_id || metadataValue(subscription, "ref_code") || metadataValue(invoice, "ref_code") || "";
  // Recovery and out-of-order invoice events use the original Checkout evidence,
  // rather than relying on a short-lived cache having survived the first webhook.
  if (!source && !validRef(candidateRef)) {
    try { source = await findSubscriptionCheckout(stripe, subscriptionId); }
    catch {
      pending = true;
      console.warn("[stripe] attribution checkout lookup pending", { event: event.id, type: event.type });
    }
    candidateRef = metadataValue(source, "ref_code") || source?.client_reference_id || candidateRef;
  }
  const hint = !validRef(candidateRef) && invoiceId ? await optionalHint(`inv:${invoiceId}`, command) : null;
  candidateRef = validRef(candidateRef) ? candidateRef : hint?.ref_code;
  const refCode = validRef(candidateRef) ? candidateRef : "";
  let candidateSlug = metadataValue(source, "ref_slug") || metadataValue(subscription, "ref_slug") || metadataValue(invoice, "ref_slug") || hint?.ref_slug || "";
  if (!validSlug(candidateSlug) && refCode) candidateSlug = (await optionalHint(`ref:${refCode}`, command))?.slug || "";
  const refSlug = validSlug(candidateSlug) ? candidateSlug : "";
  const metadata = { ...(refCode ? { ref_code: refCode } : {}), ...(refSlug ? { ref_slug: refSlug } : {}) };
  if (!Object.keys(metadata).length) return pending;

  const operations = [];
  const subscriptionChanges = metadataChanges(subscription, metadata);
  const invoiceChanges = metadataChanges(invoice, metadata);
  const customerChanges = metadataChanges(customer, metadata);
  if (Object.keys(subscriptionChanges).length) operations.push(Promise.resolve().then(() => stripe.subscriptions.update(subscriptionId, { metadata: subscriptionChanges })));
  const customerId = stripeId(subscription.customer) || stripeId(source?.customer) || stripeId(invoice?.customer);
  if (customerId && Object.keys(customerChanges).length) operations.push(Promise.resolve().then(() => stripe.customers.update(customerId, { metadata: customerChanges })));
  if (invoiceId && Object.keys(invoiceChanges).length) operations.push(Promise.resolve().then(() => stripe.invoices.update(invoiceId, { metadata: invoiceChanges })));
  // Identity has already been bound durably and synchronized. This legacy hint
  // is optional and never determines which RevenueCat user owns the subscription.
  if (source && invoiceId) operations.push(Promise.resolve().then(() => command(["SETEX", `inv:${invoiceId}`, "900", JSON.stringify({ ...metadata, app_user_id: userId })])).then((result) => {
    if (result !== "OK") throw new Error("Attribution hint was not stored");
  }));
  const results = await Promise.allSettled(operations);
  if (results.some((result) => result.status === "rejected")) {
    pending = true;
    console.warn("[stripe] attribution update pending", { event: event.id, type: event.type });
  }
  return pending;
}

export async function fulfillStripeEvent(event, { stripe, sync = rcSync, command = paymentRedis, env = process.env, resolveIdentity = resolvePaymentIdentity } = {}) {
  if (!SUPPORTED_STRIPE_EVENTS.has(event.type)) return { ignored: true, reason: "unsupported_event" };
  let session = null;
  let invoice = null;
  let subscriptionId = "";
  const object = event.data?.object;
  if (!object) throw new Error("Missing signed event object");

  if (event.type.startsWith("checkout.session.")) {
    session = object;
    if (session.mode !== "subscription") return { ignored: true, reason: "unrelated_checkout" };
    if (!["paid", "no_payment_required"].includes(session.payment_status)) return { ignored: true, reason: "payment_pending" };
    subscriptionId = stripeId(session.subscription);
  } else if (event.type.startsWith("invoice.")) {
    invoice = object;
    subscriptionId = subscriptionIdFor(invoice);
  } else if (event.type.startsWith("customer.subscription.")) {
    subscriptionId = stripeId(object);
  } else if (event.type === "charge.refunded") {
    const invoiceId = stripeId(object.invoice);
    if (!invoiceId) return { ignored: true, reason: "unrelated_charge" };
    invoice = await stripe.invoices.retrieve(invoiceId);
    subscriptionId = subscriptionIdFor(invoice);
  }
  if (!subscriptionId) return { ignored: true, reason: "unrelated_invoice" };

  // Signed event snapshots can arrive out of order. Read the current subscription
  // before choosing its identity, scope, or deciding whether metadata needs work.
  const subscription = await stripe.subscriptions.retrieve(subscriptionId, { expand: ["customer"] });
  if (!isPremiumSubscription(subscription, env)) return { ignored: true, reason: "unrelated_product" };
  if (["incomplete", "incomplete_expired"].includes(subscription.status) && !metadataValue(subscription, "app_user_id")) {
    return { ignored: true, reason: "initial_payment_pending" };
  }
  const customer = typeof subscription.customer === "object" && !subscription.customer?.deleted ? subscription.customer : null;
  const identity = await resolveIdentity({ stripe, subscription, session, invoice, customer, command });

  // Access and identity are critical. Complete these before optional affiliate
  // lookups and writes; any failure remains retryable through the webhook store.
  const ok = await sync({ appUserId: identity.userId, fetchToken: subscriptionId });
  if (!ok) {
    const error = new Error("RevenueCat sync failed; retry required");
    error.code = "revenuecat_sync_failed";
    throw error;
  }
  // RevenueCat's configured Stripe integration remains the authority for renewal,
  // refund and revocation behavior. Calling sync alone is not an entitlement test.
  let attributionPending;
  try {
    attributionPending = await preserveAttribution({ stripe, command, event, subscription: identity.subscription,
      session: identity.session, invoice, customer: identity.customer || customer, userId: identity.userId });
  } catch {
    attributionPending = true;
    console.warn("[stripe] attribution enrichment pending", { event: event.id, type: event.type });
  }
  return { synced: true, subscriptionId, userId: identity.userId, attributionPending };
}
