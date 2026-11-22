import { createHash } from "node:crypto";
import validator from "validator";
import { stripeId } from "./stripe-client.js";
import { paymentRedis } from "./payment-redis.js";

export class PaymentIdentityError extends Error {
  constructor(code) { super(code); this.code = code; }
}

export const hashCheckoutEmail = (email) => createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
const validUserId = (value) => typeof value === "string" && value.trim().length > 0 && value.length <= 256 && !/[\u0000-\u001f\u007f]/.test(value);
function metadataIdentity(object) {
  const value = object?.metadata?.app_user_id;
  if (value === undefined || value === null || value === "") return "";
  if (!validUserId(value)) throw new PaymentIdentityError("invalid_payment_identity");
  // Existing RevenueCat IDs are opaque: do not trim, rehash or migrate them.
  return value;
}

const BIND_IDENTITY = `
local current = redis.call('GET', KEYS[1])
if current then
  if ARGV[2] ~= '' and current ~= ARGV[2] then return {'conflict', current} end
  return {'bound', current}
end
redis.call('SET', KEYS[1], ARGV[1])
return {'bound', ARGV[1]}`;

function checkoutForSubscription(session, subscriptionId) {
  return session?.mode === "subscription" && session.status === "complete" && stripeId(session.subscription) === subscriptionId;
}

export async function findSubscriptionCheckout(stripe, subscriptionId, supplied = null) {
  if (checkoutForSubscription(supplied, subscriptionId)) return supplied;
  const page = await stripe.checkout.sessions.list({ subscription: subscriptionId, status: "complete", limit: 100 });
  if (page.has_more) throw new PaymentIdentityError("ambiguous_checkout_identity");
  const sessions = (page.data || []).filter((session) => checkoutForSubscription(session, subscriptionId));
  if (sessions.length > 1) throw new PaymentIdentityError("ambiguous_checkout_identity");
  return sessions[0] || null;
}

/**
 * One subscription keeps one established RevenueCat identity. Stripe subscription
 * metadata is authoritative when first binding; the durable Redis record then
 * prevents parallel events or an email change from silently moving that purchase.
 * Keep stripe:identity:v1:* with payment-state backups; these records have no TTL.
 */
export async function resolvePaymentIdentity({ stripe, subscription, session = null, invoice = null, customer = null, command = paymentRedis }) {
  const subscriptionId = stripeId(subscription);
  if (!/^sub_[A-Za-z0-9_]{1,256}$/.test(subscriptionId)) throw new PaymentIdentityError("invalid_subscription_identity");
  const key = `stripe:identity:v1:${subscriptionId}`;
  const authoritative = metadataIdentity(subscription);
  let userId = authoritative;
  let checkout = session;

  if (!authoritative) {
    const stored = await command(["GET", key]);
    if (stored !== null && stored !== undefined) {
      if (!validUserId(stored)) throw new PaymentIdentityError("invalid_stored_identity");
      userId = stored;
    }
    if (!userId) {
      checkout = await findSubscriptionCheckout(stripe, subscriptionId, session);
      userId = metadataIdentity(checkout) || metadataIdentity(invoice);
      if (!userId) {
        customer ||= typeof subscription.customer === "object" ? subscription.customer : null;
        const customerId = stripeId(subscription.customer) || stripeId(checkout?.customer) || stripeId(invoice?.customer);
        if (!customer && customerId) customer = await stripe.customers.retrieve(customerId);
        if (customer?.deleted) customer = null;
        userId = metadataIdentity(customer);
      }
      if (!userId) {
        // The original checkout email is immutable evidence for the legacy hash.
        // A current Customer email or a renewal invoice may have changed since the
        // purchase. Never invent a different identity from those mutable values.
        const originalEmail = checkout?.customer_details?.email || checkout?.customer_email
          || (invoice?.billing_reason === "subscription_create" ? invoice.customer_email : "") || "";
        if (typeof originalEmail !== "string" || !validator.isEmail(originalEmail.trim())) throw new PaymentIdentityError("payment_identity_unavailable");
        userId = hashCheckoutEmail(originalEmail);
      }
    }
  }

  const binding = await command(["EVAL", BIND_IDENTITY, "1", key, userId, authoritative]);
  if (!Array.isArray(binding) || binding[0] !== "bound" || !validUserId(binding[1])) {
    throw new PaymentIdentityError(binding?.[0] === "conflict" ? "payment_identity_conflict" : "payment_identity_store_failed");
  }
  userId = binding[1];
  if (!authoritative) {
    // This is required identity persistence, separate from optional affiliate
    // metadata. A failure remains retryable, while the Redis binding survives.
    try { await stripe.subscriptions.update(subscriptionId, { metadata: { app_user_id: userId } }); }
    catch { throw new PaymentIdentityError("payment_identity_persistence_failed"); }
    subscription = { ...subscription, metadata: { ...subscription.metadata, app_user_id: userId } };
  }
  return { userId, subscription, session: checkout, customer };
}
