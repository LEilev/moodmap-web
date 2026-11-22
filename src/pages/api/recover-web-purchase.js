import validator from "validator";
import { activationDigest, validActivationRequestId } from "../../lib/activation-claims.js";
import { getStripeClient } from "../../lib/stripe-client.js";
import { findRecoveryCheckout, prepareRecoveryDelivery } from "../../lib/web-purchase-recovery.js";
import { buildActivationLink } from "../../lib/universal-link.js";
import { sendActivationEmail } from "../../lib/activation-email.js";
import { paymentRateLimit } from "../../lib/payment-redis.js";
import { createEventStore } from "../../lib/redis-dedupe.js";

export const config = { api: { bodyParser: { sizeLimit: "2kb" } }, maxDuration: 60 };
const recoveryStore = createEventStore({ prefix: "web-recovery:v1", leaseSeconds: 90, retentionSeconds: 86400 });
export const RECOVERY_MESSAGE = "If an active web subscription matches this address, an activation link will arrive shortly. Check your inbox and spam folder.";
const accepted = (res) => res.status(200).json({ ok: true, message: RECOVERY_MESSAGE });

export function createRecoveryHandler({ getStripe = getStripeClient, find = findRecoveryCheckout, makeLink = buildActivationLink,
  send = sendActivationEmail, store = recoveryStore, limit = paymentRateLimit, prepare = prepareRecoveryDelivery, env = process.env, now = Date.now } = {}) {
  return async function handler(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    if (req.method !== "POST") return res.setHeader("Allow", "POST").status(405).end();
    if (!String(req.headers?.["content-type"] || "").toLowerCase().startsWith("application/json")) return res.status(415).json({ ok: false, message: "Please use the recovery form." });
    const origin = req.headers?.origin;
    const allowedOrigins = new Set(["https://moodmap-app.com", "https://www.moodmap-app.com"]);
    if (origin && !allowedOrigins.has(origin) && !(env.NODE_ENV !== "production" && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))) return res.status(403).json({ ok: false, message: "Please use the MoodMap recovery form." });
    const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
    if (email.length > 254 || !validator.isEmail(email)) return res.status(400).json({ ok: false, message: "Enter the email address used for your web purchase." });
    const requestId = req.body?.requestId;
    if (!validActivationRequestId(requestId)) return res.status(400).json({ ok: false, message: "Please reload the recovery form and try again." });
    if (!env.RESEND_API_KEY) return res.status(503).json({ ok: false, message: "Email recovery is temporarily unavailable. Please try again later." });
    let lease;
    let deliveryId;
    let completed = false;
    try {
      const forwarded = req.headers?.["x-forwarded-for"];
      const ip = (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : req.socket?.remoteAddress) || "unknown";
      if (!await limit(`web-recovery:ip:${activationDigest(ip)}`, 15, 3600)) {
        res.setHeader("Retry-After", "3600");
        return res.status(429).json({ ok: false, message: "Too many requests. Please try again later." });
      }
      const recipientKey = activationDigest(email.toLowerCase());
      const checkout = await find(email, { stripe: getStripe() });
      if (!checkout) return accepted(res);
      // A finder may only return a verified Stripe address. Do not permit
      // lookup results to send mail to a different recipient or expose access.
      if (checkout.email.toLowerCase() !== email.toLowerCase()) return accepted(res);
      deliveryId = activationDigest(`${recipientKey}:${checkout.subscription.id}:${requestId}`);
      lease = await store.acquire(deliveryId);
      if (lease.state === "processed") return accepted(res);
      if (lease.state === "busy") {
        res.setHeader("Retry-After", "5");
        return res.status(503).json({ ok: false, message: "Your request is still being processed. Check your inbox, then try again shortly if needed." });
      }
      if (lease.state !== "acquired") throw new Error("Recovery lease unavailable");
      // A new explicit request gets a new link immediately, including for a
      // second device. Retries keep one issuance time, payload and provider key.
      // The atomic quota counts new deliveries, not retries of the same one.
      const prepared = await prepare(deliveryId, recipientKey, { now: now() });
      if (prepared.limited) return accepted(res);
      const issuedAt = prepared.issuedAt;
      const link = makeLink(checkout.userId, checkout.sessionId, issuedAt + 86400, { now: issuedAt * 1000, idempotencyKey: deliveryId, env });
      if (!await send({ email: checkout.email, link, deliveryId: `moodmap-recovery/${deliveryId}`, env })) throw new Error("Recovery email was not accepted");
      await store.complete(deliveryId, lease.token);
      completed = true;
      return accepted(res);
    } catch {
      console.error("[web-recovery] request remains retryable", { code: "service_unavailable" });
      return res.status(503).json({ ok: false, message: "Recovery is temporarily unavailable. Please try again shortly." });
    } finally {
      if (lease?.token && !completed) {
        try { await store.release(deliveryId, lease.token); } catch { /* lease expires */ }
      }
    }
  };
}
export default createRecoveryHandler();
