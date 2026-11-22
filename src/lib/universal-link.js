import crypto from "node:crypto";
import { createActivationToken } from "./activation-token.js";

// Preserve the released app's u/s/exp/sig wire format. Only verified server
// payment flows may issue links. RevenueCat remains the entitlement authority.
export function generateHmacSignature(userId, sessionId, exp) {
  const secret = process.env.HMAC_SECRET;
  if (!secret) throw new Error("Activation signing is not configured");
  if (typeof userId !== "string" || !userId || userId.length > 256 || typeof sessionId !== "string" || !sessionId || !Number.isSafeInteger(Number(exp))) throw new Error("Invalid activation parameters");
  return crypto.createHmac("sha256", secret).update(`${sessionId}:${userId}:${exp}`).digest("hex");
}
export function verifyHmacSignature(userId, sessionId, exp, sig) {
  const ts = Number(exp);
  if (typeof sig !== "string" || !/^[a-f0-9]{64}$/i.test(sig) || !Number.isSafeInteger(ts) || ts <= Math.floor(Date.now() / 1000)) return false;
  try {
    const expected = generateHmacSignature(userId, sessionId, ts);
    return crypto.timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(sig, "hex"));
  } catch { return false; }
}
export function buildActivationLink(userId, sessionId, exp = Math.floor(Date.now() / 1000) + 600, options = {}) {
  const token = createActivationToken(userId, sessionId, Number(exp), options);
  const query = new URLSearchParams({ token });
  // Older released apps still understand these fields. Updated apps prefer the
  // server-only token and always verify the purchase through the redemption API.
  // A deployment without the historical HMAC can use the updated app normally.
  if (process.env.HMAC_SECRET) {
    query.set("u", userId); query.set("s", sessionId); query.set("exp", String(exp));
    query.set("sig", generateHmacSignature(userId, sessionId, exp));
  }
  return `https://moodmap-app.com/activate?${query}`;
}
