import { checkoutReferralId, validReferralId, validReferralSlug, waitForReferral } from "./referral-attribution.mjs";
import { hasConsent } from "./site-consent.mjs";

// Standard Stripe Payment Links used for all web and affiliate checkouts.
// Stripe displays the prices and subscription terms before payment.
export const PLAN_LINKS = Object.freeze({
  monthly: "https://buy.stripe.com/aFabJ27zZgea0lgfzP3ks03",
  yearly: "https://buy.stripe.com/6oU5kE2fFgea2to2N33ks04",
});

export function checkoutPlan(value) {
  return value === "monthly" || value === "yearly" ? value : null;
}

/** Canonical local handoff: carry only a known plan and the vendor's public link slug. */
export function buyPath({ plan, via } = {}) {
  if (!checkoutPlan(plan)) return "/pro";
  const params = new URLSearchParams({ type: plan });
  if (validReferralSlug(via)) params.set("via", via);
  return `/buy?${params}`;
}

/** One Stripe URL builder. No caller URL, customer data, slug, or pk_* query is forwarded. */
export function checkoutHref({ plan, referralEnabled = false, referralId } = {}) {
  if (!checkoutPlan(plan)) return "/pro";
  const url = new URL(PLAN_LINKS[plan]);
  if (referralEnabled && validReferralId(referralId)) url.searchParams.set("client_reference_id", referralId);
  return url.href;
}

/** Called by the checkout click, never by a page-view timer. */
export async function prepareCheckout(win, { plan, signal, timeoutMs } = {}) {
  const result = await waitForReferral(win, { signal, timeoutMs });
  if (result.status === "aborted" || signal?.aborted) return null;
  // Re-check the live choice and vendor value after the asynchronous wait.
  const referralId = checkoutReferralId(win);
  return checkoutHref({ plan, referralEnabled: hasConsent(win, "referral"), referralId });
}
