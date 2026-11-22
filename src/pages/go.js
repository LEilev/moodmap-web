import { buyPath, checkoutPlan } from "../lib/checkout-links.mjs";

/** Existing affiliate entry points use the same explicit /buy handoff. */
export async function getServerSideProps({ query = {}, params = {}, res }) {
  res.setHeader("Cache-Control", "private, no-store, max-age=0, must-revalidate");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  const plan = checkoutPlan(params.type ?? query.type ?? "monthly");
  const destination = buyPath({ plan, via: query.via ?? query.ref });
  return { redirect: { destination, permanent: false } };
}

export default function ReferralCheckoutEntry() {
  return null;
}
