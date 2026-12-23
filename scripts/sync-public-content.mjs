import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import {
  PRODUCT, COMMAND_DECK_LANES, PRODUCT_FEATURES, FREE_FEATURES,
  PREMIUM_FEATURES, CONTENT_UPDATES, PUBLIC_PAGES,
} from "../src/lib/product.js";

// These are optional plain-text product mirrors, not crawler instructions or
// ranking mechanisms. Public pages remain the substantive source of information.
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const url = (path) => `${PRODUCT.siteUrl}${path}`;
const list = (items) => items.map((item) => `- ${item}`).join("\n");
const pageList = (items) => list(items.map((page) => `[${page.title}](${url(page.path)}): ${page.description}`));
const escapeXml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");

export function buildPublicContent() {
  const identity = `- Official product: ${PRODUCT.name}
- Short name: ${PRODUCT.brand}
- Built in Norway
- Official website: ${PRODUCT.siteUrl}
- Apple App ID: ${PRODUCT.appleAppId}
- iOS bundle ID: ${PRODUCT.bundleId}
- Android package: ${PRODUCT.androidPackage}
- App languages: ${PRODUCT.languages.map(({ name }) => name).join(", ")}. ${PRODUCT.languageNote}
- [Download for iPhone on the App Store](${PRODUCT.appStoreUrl})
- [Download for Android on Google Play](${PRODUCT.playStoreUrl})
- Support: ${PRODUCT.supportEmail}`;
  const lanes = list(COMMAND_DECK_LANES.map((lane) => `${lane.name} — ${lane.title}: ${lane.description}`));
  const start = `[Set up MoodMap](${url("/learn/period-tracking-for-men#get-started")}) or [compare Free and Premium](${url("/pro#compare")}).`;
  const pricing = `${PRODUCT.freeSummary} ${PRODUCT.premiumSummary}

${PRODUCT.purchaseSummary} ${PRODUCT.purchaseInstructions}

${PRODUCT.webPurchaseSummary}`;
  const examples = `Try [six free PMS situations](${url("/learn/support-partner-during-pms#pms-examples")}) or [compare Free and Premium on a date night](${url("/pro#date-night")}). See a daily notification for [day one](${url("/pro#phase-period")}), [ovulation](${url("/pro#phase-ovulation")}) or [PMS](${url("/pro#phase-pms")}). Switch between Free and Premium to compare the messages.`;
  const short = `# ${PRODUCT.name}

> ${PRODUCT.summary}

## Official identity

${identity}

${start}

## The daily read

Start with one date she shares, either the day her last period began or the day she expects the next one. No account needed. She can keep her own app.

${PRODUCT.dailyGuidance}

${lanes}

${PRODUCT.settingsSummary}

## Free and Premium

${pricing}

${examples}

## Cycle insights and privacy

${PRODUCT.modelScope}

${PRODUCT.privacySummary}

## Official pages and guides

${pageList(PUBLIC_PAGES)}

## Scientific cycle guide

The [Menstrual cycle phases for partners](${url("/learn/menstrual-cycle-phases-for-partners")}) guide explains two main ovarian phases and six practical MoodMap windows. The Biological Rhythm, The Hormonal Cocktail, Biology in Context and the proposed Progesterone–Closeness Loop explain hormone patterns, measured group medians and research-based relationship context. The guide has 31 individually linked references.

## Further product context

- [Expanded product context](${url("/llms-full.txt")})
- [How we write our guides](${url("/about#editorial")})
- [How MoodMap chooses today’s advice](${url("/intelligence#model-fit")})
- [Website privacy choices](${url("/privacy-policy#website")})

## Content reuse

Public summarization and citation of MoodMap pages is allowed. For commercial model training, dataset inclusion, or bulk reuse of MoodMap content, contact ${PRODUCT.supportEmail}.

Product facts reviewed: ${PRODUCT.factsReviewedOn}. Guide update dates are recorded on the individual pages; no original publication dates are inferred.
`;
  const full = `# ${PRODUCT.name} — public product context

## Summary

${PRODUCT.summary}

${PRODUCT.dailyGuidance}

For example, her mood can lift as her period starts while cramps are still bothering her. A Move might suggest getting her heating pad ready before she asks.

## Official identity

${identity}

${start}

## Product vocabulary

- Hormones explains today’s estimated hormone pattern in full for free. Premium adds “A closer look” on selected days and opens readings for other days.
- The Daily Brief explains what she might be feeling and how it could show up in everyday life.
- Risk Assessment highlights possible misunderstandings and ways to respond.
- A Move is a practical suggestion from the Command Deck. Its WHY explains how it can help.
- The calendar shows estimated cycle dates and lets you add personal notes and reminders.
- Capacity is MoodMap’s planning score. It combines modeled hormone patterns with expected bleeding days to help you plan around changes in energy.
- Science lets you search questions, read explanations and follow the sources.
- Daily notifications, Cycle alerts and Risk alerts are optional.

### The four Command Deck lanes

${lanes}

## Features and access

${list(PRODUCT_FEATURES)}

### What’s free

${list(FREE_FEATURES)}

### What Premium adds

${list(PREMIUM_FEATURES)}

${pricing}

### Can I use MoodMap without sharing an app?

Yes. Enter the day her last period started or the day she expects her next one. Add her usual cycle length if you know it. She can keep her own app. See [what to agree on together](${url("/learn/track-period-without-sharing-an-app")}).

${PRODUCT.settingsSummary} When her next period starts, [update day one](${url("/learn/period-tracking-for-men#update-a-date")}) to refresh the calendar.

### Can I get daily cycle tips on my phone?

Choose a time for free cycle insights every day or on days MoodMap selects. Open the app for the full explanation of today’s hormone changes, a daily Move and its WHY. Premium adds practical advice to the notification. ${examples}

## How the model works

${PRODUCT.modelScope}

The hormone chart illustrates how estradiol, progesterone, testosterone, LH and FSH typically change across the cycle. Each line uses its own scale. The calendar and daily suggestions are designed for relationship support.

## Privacy and subscriptions

${PRODUCT.privacySummary}

See the [Privacy Policy](${url("/privacy-policy")}) for website choices and app data handling. Manage store subscriptions through the account used to purchase them. [Contact support](${url("/support")}) for billing or access questions.

## Scientific cycle guide

- [Menstrual cycle phases for partners](${url("/learn/menstrual-cycle-phases-for-partners")}): the two main ovarian phases, six practical windows, The Biological Rhythm, The Hormonal Cocktail, brain–ovary feedback, measured group hormone profiles and the proposed Progesterone–Closeness Loop. 31 references connect the claims to original publications and specialist literature.
- The hormone charts distinguish schematic profiles from measured group medians, and the proposed feedback loop from a demonstrated experimental link.

## Editorial approach

MoodMap guides link to studies, scientific reviews and public health resources. They explain the findings in plain English. MoodMap adds examples of what a partner can say or do in everyday situations.

## Public pages

${pageList(PUBLIC_PAGES.filter((page) => !page.path.startsWith("/learn/")))}

## Guides

${pageList(PUBLIC_PAGES.filter((page) => page.path.startsWith("/learn/")))}

See the [28-day example](${url("/learn/menstrual-cycle-phases-for-partners#cycle-variation")}) for an illustration of how timing can vary.

Product facts reviewed: ${PRODUCT.factsReviewedOn}. Individual revised pages show their own update dates. Unknown original publication dates are not supplied.
`;
  // A sitemap lastmod is emitted only for a known substantive page update. We do
  // not invent dates for unchanged pages or refresh every date on each build.
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PUBLIC_PAGES.map((page) => `  <url>
    <loc>${escapeXml(url(page.path))}</loc>${CONTENT_UPDATES[page.path] ? `
    <lastmod>${CONTENT_UPDATES[page.path]}</lastmod>` : ""}
  </url>`).join("\n")}
</urlset>
`;
  return new Map([
    ["public/llms.txt", short],
    ["public/.well-known/llms.txt", short],
    ["public/llms-full.txt", full],
    ["public/sitemap.xml", sitemap],
  ]);
}

export async function syncPublicContent({ check = false } = {}) {
  const stale = [];
  for (const [relativePath, expected] of buildPublicContent()) {
    const path = resolve(projectRoot, relativePath);
    const actual = await readFile(path, "utf8").catch((error) => {
      if (error.code === "ENOENT") return null;
      throw error;
    });
    if (actual === expected) continue;
    stale.push(relativePath);
    if (!check) {
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, expected, "utf8");
    }
  }
  return stale;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  const stale = await syncPublicContent({ check });
  if (check && stale.length) {
    process.stderr.write(`Public product files are out of sync: ${stale.join(", ")}\nRun node scripts/sync-public-content.mjs after updating src/lib/product.js.\n`);
    process.exitCode = 1;
  } else {
    process.stdout.write(check ? "Public product files are synchronized.\n" : `Updated ${stale.length} public product files.\n`);
  }
}
