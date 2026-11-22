import { createHash } from "node:crypto";
import { paymentRedis } from "./payment-redis.js";

export const validActivationRequestId = (value) => typeof value === "string" && /^[A-Za-z0-9_-]{20,128}$/.test(value);
export const activationDigest = (value) => createHash("sha256").update(value).digest("hex");

// Bind a credential to one client request atomically. Repeating the same request
// after a timeout is safe; another device needs a newly emailed activation link.
export const CLAIM_ACTIVATION_SCRIPT = `
local previous = redis.call('GET', KEYS[1])
if previous then
  if previous == ARGV[1] then return 'replayed' end
  return 'used'
end
redis.call('SET', KEYS[1], ARGV[1], 'EX', ARGV[2])
return 'claimed'`;

export async function claimActivation(credential, requestId, exp, { command = paymentRedis, now = Date.now() } = {}) {
  if (!validActivationRequestId(requestId) || typeof credential !== "string" || !credential) throw new Error("Invalid activation claim");
  const seconds = exp - Math.floor(now / 1000);
  if (!Number.isSafeInteger(seconds) || seconds <= 0 || seconds > 86430) return "expired";
  const result = await command(["EVAL", CLAIM_ACTIVATION_SCRIPT, "1", `web-activation:v2:${activationDigest(credential)}`, activationDigest(requestId), String(seconds)]);
  if (!["claimed", "replayed", "used"].includes(result)) throw new Error("Activation store is unavailable");
  return result;
}
