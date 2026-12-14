// Shared Upstash Redis client and lock helper for the remaining server routes.
import { Redis } from '@upstash/redis';

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

/** Singleton client (Edge-safe). Will be `null` if env vars are missing. */
export const redis = (url && token) ? new Redis({ url, token }) : /** @type {null} */ (null);

/**
 * setNX - Set a key only if it does not exist (dedupe/lock), with TTL.
 * @param {string} key
 * @param {string|number|boolean|object} value - Will be stringified if object.
 * @param {number} ttlSec - Expiration (seconds)
 * @returns {Promise<boolean>} true if set (acquired), false if key already exists or on error.
 */
export async function setNX(key, value, ttlSec) {
  try {
    if (!redis) throw new Error('Upstash Redis not configured');
    const v = (typeof value === 'string') ? value : JSON.stringify(value);
    // Upstash returns "OK" when SET succeeds, null when NX fails.
    const res = await redis.set(key, v, { nx: true, ex: ttlSec });
    return res === 'OK';
  } catch (err) {
    console.error('[redis.setNX] error:', err?.message || err);
    return false;
  }
}
