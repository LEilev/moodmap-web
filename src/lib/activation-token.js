import { createHash, createHmac, createCipheriv, createDecipheriv, randomBytes, timingSafeEqual } from "node:crypto";
import { validSessionId } from "./checkout-access.js";

const PURPOSE = "moodmap:web-activation:v2:";
const MAX_LIFETIME = 86400;
const validUser = (value) => typeof value === "string" && value.length > 0 && value.length <= 256;

function serverSecret(env) {
  // This key is never included in the native app. The historical native HMAC
  // is deliberately not a fallback for issuing the new activation credential.
  const secret = env.WEB_ACTIVATION_SECRET || env.RECEIPT_TOKEN_SECRET || env.STRIPE_SECRET_KEY;
  if (!secret) throw new Error("Web activation signing is not configured");
  return secret;
}
function signature(payload, env) {
  return createHmac("sha256", serverSecret(env)).update(`${PURPOSE}${payload}`).digest("hex");
}
function encryptionKey(env) {
  return createHmac("sha256", serverSecret(env)).update(`${PURPOSE}encryption`).digest();
}

export function createActivationToken(userId, sessionId, exp, { env = process.env, now = Date.now(), idempotencyKey = "" } = {}) {
  const iat = Math.floor(now / 1000);
  if (!validSessionId(sessionId) || !validUser(userId) || !Number.isSafeInteger(exp)
      || exp <= iat || exp - iat > MAX_LIFETIME) throw new Error("Invalid activation parameters");
  // A delivery retry must produce the same email body and credential. Normal
  // issuance gets a fresh nonce; only a server-owned delivery key is passed here.
  const nonce = idempotencyKey
    ? createHash("sha256").update(`${PURPOSE}${sessionId}:${idempotencyKey}`).digest("hex")
    : randomBytes(32).toString("hex");
  const plain = Buffer.from(JSON.stringify({ v: 2, s: sessionId, u: userId, iat, exp, nonce }));
  // Keep the Checkout bearer reference and RevenueCat identity out of the token.
  // Provider retries use a synthetic IV from a separately derived MAC domain;
  // changing any plaintext byte changes that IV. Normal issuance is random.
  const iv = idempotencyKey
    ? createHmac("sha256", serverSecret(env)).update(`${PURPOSE}iv:`).update(plain).digest().subarray(0, 12)
    : randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(env), iv);
  cipher.setAAD(Buffer.from(PURPOSE));
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);
  const payload = Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64url");
  return `v2.${payload}.${signature(payload, env)}`;
}

export function verifyActivationToken(token, { env = process.env, now = Date.now() } = {}) {
  if (typeof token !== "string" || token.length > 2048) return null;
  const [version, payload, sig, extra] = token.split(".");
  if (version !== "v2" || extra !== undefined || !/^[A-Za-z0-9_-]+$/.test(payload || "") || !/^[a-f0-9]{64}$/.test(sig || "")) return null;
  try {
    const expected = signature(payload, env);
    if (!timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(sig, "hex"))) return null;
    const bytes = Buffer.from(payload, "base64url");
    if (bytes.length < 29) return null;
    const decipher = createDecipheriv("aes-256-gcm", encryptionKey(env), bytes.subarray(0, 12));
    decipher.setAAD(Buffer.from(PURPOSE));
    decipher.setAuthTag(bytes.subarray(12, 28));
    const claims = JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString("utf8"));
    const ts = Math.floor(now / 1000);
    if (claims.v !== 2 || !validSessionId(claims.s) || !validUser(claims.u)
        || !Number.isSafeInteger(claims.iat) || !Number.isSafeInteger(claims.exp)
        || claims.iat > ts + 30 || claims.exp <= ts || claims.exp <= claims.iat
        || claims.exp - claims.iat > MAX_LIFETIME || !/^[a-f0-9]{64}$/.test(claims.nonce || "")) return null;
    return claims;
  } catch { return null; }
}
