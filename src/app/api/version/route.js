// src/app/api/version/route.js
export const runtime = "nodejs";
// Cache the public response once, at the Vercel edge. No Next route/data cache.
export const dynamic = "force-dynamic";

const IOS_APP_STORE_ID = "6746102626";
const IOS_BUNDLE_ID = "com.eilev.moodmapnextgen";
const ANDROID_PACKAGE = "com.eilev.moodmapnextgen";

function validVersion(value) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return /^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(text) ? text : null;
}

async function appleRelease() {
  const configured = Number(process.env.MOODMAP_VERSION_FETCH_TIMEOUT_MS || "2500");
  const timeoutMs = Number.isFinite(configured)
    ? Math.max(250, Math.min(5000, configured))
    : 2500;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`https://itunes.apple.com/lookup?id=${IOS_APP_STORE_ID}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    // Keep the deadline active while reading the body too.
    const data = await response.json();
    if (!Array.isArray(data?.results)) return null;
    const app = data.results.find(entry =>
      (entry?.trackId === IOS_APP_STORE_ID || entry?.trackId === Number(IOS_APP_STORE_ID)) &&
      (entry.bundleId === undefined || entry.bundleId === IOS_BUNDLE_ID)
    );
    const latestVersion = validVersion(app?.version);
    if (!latestVersion) return null;
    const minimumOsVersion = typeof app.minimumOsVersion === "string"
      ? app.minimumOsVersion.trim() : "";
    return /^\d{1,5}(?:\.\d{1,5}){0,2}$/.test(minimumOsVersion)
      ? { latestVersion, minimumOsVersion }
      : { latestVersion };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET() {
  const auto = (process.env.MOODMAP_AUTOFETCH_IOS ?? "true").trim().toLowerCase() === "true";
  const configuredIOS = validVersion(process.env.MOODMAP_IOS_LATEST_VERSION);
  const configuredAndroid = validVersion(process.env.MOODMAP_ANDROID_LATEST_VERSION);
  const latestApple = auto ? await appleRelease() : null;
  const iosSource = latestApple ? "apple" : !auto && configuredIOS ? "configured" : "fallback";

  // Preserve schema 1 and the previously shipped defaults for older clients.
  // A fallback is not a confirmed rollback of a newer App Store release.
  return Response.json({
    schemaVersion: 1,
    ios: {
      ...(latestApple || { latestVersion: configuredIOS || "5.0.10" }),
      source: iosSource,
      storeUrl: `itms-apps://apps.apple.com/app/id${IOS_APP_STORE_ID}`,
      webUrl: `https://apps.apple.com/app/id${IOS_APP_STORE_ID}`,
    },
    android: {
      latestVersion: configuredAndroid || "5.0.8",
      source: configuredAndroid ? "configured" : "fallback",
      storeUrl: `market://details?id=${ANDROID_PACKAGE}`,
      webUrl: `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`,
    },
    generatedAt: new Date().toISOString(),
  }, {
    headers: {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Vercel-CDN-Cache-Control": iosSource === "fallback"
        ? "public, s-maxage=60"
        : "public, s-maxage=600, stale-while-revalidate=30",
    },
  });
}
