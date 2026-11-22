// src/app/activate/page.js
import ActivateClient from "./ActivateClient";
import { validSessionId } from "@/lib/checkout-access.js";
import { verifyHmacSignature } from "@/lib/universal-link.js";
import { verifyActivationToken } from "@/lib/activation-token.js";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Activate",
  referrer: "no-referrer",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default async function ActivatePage({ searchParams }) {
  const params = await searchParams || {};
  const first = (value) => typeof value === "string" ? value : "";
  const s = first(params.s);
  const u = first(params.u);
  const exp = first(params.exp);
  const sig = first(params.sig);
  const token = first(params.token);
  const claims = token ? verifyActivationToken(token) : null;
  const legacyValid = validSessionId(s) && verifyHmacSignature(u, s, exp, sig);
  const matchingLegacy = legacyValid && claims && s === claims.s && u === claims.u && Number(exp) === claims.exp;
  const activation = claims ? { token, ...(matchingLegacy ? { u, s, exp, sig } : {}) }
    : !token && legacyValid ? { u, s, exp, sig } : null;
  return <ActivateClient activation={activation} refreshHref="/account" />;
}
