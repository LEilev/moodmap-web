import { stripeId } from "./stripe-client.js";

// Include both current and historical MoodMap prices in this optional list.
// An empty list preserves the existing dedicated-Stripe-account setup.
export function premiumPriceIds(env = process.env) {
  return new Set((env.STRIPE_PREMIUM_PRICE_IDS || "").split(",").map((value) => value.trim()).filter(Boolean));
}

export function isPremiumSubscription(subscription, env = process.env) {
  const allowed = premiumPriceIds(env);
  return allowed.size === 0 || subscription?.items?.data?.some((item) => allowed.has(stripeId(item.price))) === true;
}
