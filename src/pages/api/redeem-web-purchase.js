import { CheckoutError, validSessionId, verifyCheckout } from "../../lib/checkout-access.js";
import { verifyActivationToken } from "../../lib/activation-token.js";
import { activationDigest, claimActivation, validActivationRequestId } from "../../lib/activation-claims.js";
import { verifyHmacSignature } from "../../lib/universal-link.js";
import { paymentRateLimit } from "../../lib/payment-redis.js";
import { rcSync } from "../../lib/rcSync.js";

export const config = { api: { bodyParser: { sizeLimit: "4kb" } }, maxDuration: 60 };
const failure = (res, status, code, message) => res.status(status).json({ ok: false, code, message });

export function createRedemptionHandler({ verify = verifyCheckout, verifyProof = verifyActivationToken, verifyLegacy = verifyHmacSignature,
  claim = claimActivation, sync = rcSync, limit = paymentRateLimit, env = process.env, now = Date.now } = {}) {
  return async function handler(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    if (req.method !== "POST") return res.setHeader("Allow", "POST").status(405).end();
    const body = req.body || {};
    if (!validActivationRequestId(body.requestId)) return failure(res, 400, "invalid_request", "Please open your activation link again.");
    let claims;
    let credential;
    if (body.token !== undefined) {
      claims = verifyProof(body.token, { env, now: now() });
      credential = body.token;
    } else {
      // Existing emailed links remain usable in the updated app. A legacy
      // signature alone is never proof of access: Stripe and identity are checked below.
      const exp = Number(body.exp);
      if (validSessionId(body.sessionId) && typeof body.userId === "string" && body.userId.length <= 256
          && Number.isSafeInteger(exp) && exp <= Math.floor(now() / 1000) + 86430
          && verifyLegacy(body.userId, body.sessionId, exp, body.sig)) {
        claims = { s: body.sessionId, u: body.userId, exp };
        credential = `legacy:${body.sessionId}:${body.userId}:${exp}:${String(body.sig).toLowerCase()}`;
      }
    }
    if (!claims) return failure(res, 401, "activation_expired", "This link is invalid or has expired. Request a new link from the website.");
    try {
      if (!await limit(`activation:redeem:${activationDigest(credential)}`, 30, 3600)) {
        res.setHeader("Retry-After", "60");
        return failure(res, 429, "too_many_attempts", "Please wait a little before trying this link again.");
      }
      const checkout = await verify(claims.s);
      if (checkout.userId !== claims.u) return failure(res, 403, "identity_mismatch", "This link no longer matches the purchase. Request a new activation link.");
      const claimed = await claim(credential, body.requestId, claims.exp, { now: now() });
      if (claimed === "used") return failure(res, 409, "activation_used", "This link has already been used on another device. Request a new link for this device.");
      if (claimed === "expired") return failure(res, 410, "activation_expired", "This link has expired. Request a new activation link.");
      // This is also recovery for an incomplete webhook import. RevenueCat
      // receipt submission is idempotent; a temporary failure retains the same
      // client claim so a retry can finish without consuming another link.
      if (!await sync({ appUserId: checkout.userId, fetchToken: checkout.subscription.id })) {
        res.setHeader("Retry-After", "5");
        return failure(res, 503, "activation_pending", "Your payment is confirmed. Access is still being prepared; please try again shortly.");
      }
      // The app must read CustomerInfo and confirm the active `pro` entitlement
      // after logIn. Successful receipt import is not a Premium success message.
      return res.status(200).json({ ok: true, userId: checkout.userId });
    } catch (error) {
      if (error instanceof CheckoutError) {
        return failure(res, error.status, error.code, error.code === "payment_pending"
          ? "Your payment is still processing. Please try again once it is confirmed."
          : "We could not confirm an active web subscription for this link. Request a new link or contact support.");
      }
      console.error("[activation] redemption remains retryable", { code: "service_unavailable" });
      res.setHeader("Retry-After", "5");
      return failure(res, 503, "service_unavailable", "Activation is temporarily unavailable. Please try the same link again.");
    }
  };
}
export default createRedemptionHandler();
