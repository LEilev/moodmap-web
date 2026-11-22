import { CheckoutError, verifyCheckout } from "./checkout-access.js";
import { paymentRedis } from "./payment-redis.js";

const normalizedEmail = (value) => typeof value === "string" ? value.trim().toLowerCase() : "";
const quotedSearchValue = (value) => `"${value.replace(/[\\"]/g, "\\$&")}"`;

const PREPARE_DELIVERY = `
local issued = redis.call('GET', KEYS[1])
if issued then return {'existing', issued} end
local count = tonumber(redis.call('GET', KEYS[2]) or '0')
if count >= 5 then return {'limited', '0'} end
count = redis.call('INCR', KEYS[2])
if count == 1 then redis.call('EXPIRE', KEYS[2], 3600) end
redis.call('SET', KEYS[1], ARGV[1], 'EX', 86400)
return {'created', ARGV[1]}`;

export async function prepareRecoveryDelivery(deliveryId, recipientKey, { command = paymentRedis, now = Date.now() } = {}) {
  if (!/^[a-f0-9]{64}$/.test(deliveryId) || !/^[a-f0-9]{64}$/.test(recipientKey)) throw new Error("Invalid recovery delivery");
  const ts = Math.floor(now / 1000);
  const result = await command(["EVAL", PREPARE_DELIVERY, "2", `web-recovery:issued:${deliveryId}`, `web-recovery:quota:${recipientKey}`, String(ts)]);
  if (Array.isArray(result) && result[0] === "limited") return { limited: true };
  const issuedAt = Number(result?.[1]);
  if (!Array.isArray(result) || !["created", "existing"].includes(result[0]) || !Number.isSafeInteger(issuedAt)
      || issuedAt > ts + 30 || issuedAt <= ts - 86400) throw new Error("Recovery issuance unavailable");
  return { limited: false, issuedAt };
}

/** Read-only discovery. Access and identity still come from verifyCheckout. */
export async function findRecoveryCheckout(email, { stripe, verify = verifyCheckout, now = Date.now, budgetMs = 20000 } = {}) {
  const wanted = normalizedEmail(email);
  const deadline = now() + budgetMs;
  const checkBudget = () => { if (now() >= deadline) throw new Error("Recovery lookup timed out"); };
  // Stripe list is immediately consistent but case-sensitive. Search fills in
  // historical case variants; every result is compared exactly after folding case.
  const [listed, searched] = await Promise.allSettled([
    stripe.customers.list({ email: email.trim(), limit: 100 }),
    stripe.customers.search({ query: `email:${quotedSearchValue(wanted)}`, limit: 100 }),
  ]);
  checkBudget();
  if (listed.status === "rejected") throw listed.reason;
  if (searched.status === "rejected" && !listed.value.data?.length) throw searched.reason;
  const customers = new Map();
  const collect = (items) => {
    for (const customer of items || []) {
      if (!customer.deleted && normalizedEmail(customer.email) === wanted) customers.set(customer.id, customer);
    }
  };
  collect(listed.value.data);
  if (searched.status === "fulfilled") collect(searched.value.data);
  let listPage = listed.value;
  while (listPage.has_more && listPage.data?.length) {
    checkBudget();
    listPage = await stripe.customers.list({ email: email.trim(), limit: 100, starting_after: listPage.data.at(-1).id });
    collect(listPage.data);
  }
  let searchPage = searched.status === "fulfilled" ? searched.value : null;
  while (searchPage?.has_more && searchPage.next_page) {
    checkBudget();
    searchPage = await stripe.customers.search({ query: `email:${quotedSearchValue(wanted)}`, limit: 100, page: searchPage.next_page });
    collect(searchPage.data);
  }
  for (const customer of customers.values()) {
    for (const status of ["active", "trialing"]) {
      let cursor;
      do {
        checkBudget();
        const page = await stripe.subscriptions.list({ customer: customer.id, status, limit: 100, ...(cursor ? { starting_after: cursor } : {}) });
        for (const subscription of page.data || []) {
          checkBudget();
          const sessions = await stripe.checkout.sessions.list({ subscription: subscription.id, limit: 100 });
          for (const session of sessions.data || []) {
            if (session.mode !== "subscription" || session.status !== "complete") continue;
            try {
              const checkout = await verify(session.id, { stripe });
              checkBudget();
              // Recheck the current Stripe recipient, not just a potentially
              // stale Search result. The caller never supplies a delivery URL.
              const currentCustomer = checkout.session.customer;
              const currentEmail = typeof currentCustomer === "object" && !currentCustomer?.deleted
                ? normalizedEmail(currentCustomer?.email) : "";
              // A changed current billing address supersedes the historical
              // Checkout address. A stale Search result must not grant recovery
              // to the previous mailbox after that change.
              const recipient = currentEmail || normalizedEmail(checkout.email);
              if (recipient !== wanted) continue;
              return { ...checkout, email: recipient };
            } catch (error) {
              if (error instanceof CheckoutError && ["invalid_checkout", "invalid_product", "payment_pending", "subscription_unavailable", "checkout_email_unavailable"].includes(error.code)) continue;
              throw error;
            }
          }
        }
        cursor = page.has_more && page.data?.length ? page.data.at(-1).id : null;
      } while (cursor);
    }
  }
  return null;
}
