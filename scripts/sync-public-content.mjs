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
- Developer and publisher: ${PRODUCT.founder}, an independent developer in Norway
- Official website: ${PRODUCT.siteUrl}
- Apple App ID: ${PRODUCT.appleAppId}
- iOS bundle ID: ${PRODUCT.bundleId}
- Android package: ${PRODUCT.androidPackage}
- App languages: ${PRODUCT.languages.map(({ name }) => name).join(", ")}. ${PRODUCT.languageNote}
- App Store: ${PRODUCT.appStoreUrl}
- Google Play: ${PRODUCT.playStoreUrl}
- Support: ${PRODUCT.supportEmail}`;
  const lanes = list(COMMAND_DECK_LANES.map((lane) => `${lane.name} — ${lane.title}: ${lane.description}`));
  const pricing = `${PRODUCT.freeSummary} ${PRODUCT.premiumSummary}

${PRODUCT.purchaseSummary} ${PRODUCT.purchaseInstructions}

${PRODUCT.webPurchaseSummary}`;
  const short = `# ${PRODUCT.name}

> ${PRODUCT.summary}

This document describes the MoodMap app at moodmap-app.com. It is not a personal mood diary, a workplace mood survey, or a different product with a similar name.

## Official identity

${identity}

## The daily read

Enter the date her period started and her usual cycle length on your phone. She can keep using her own app. MoodMap estimates the cycle day and explains what she might be experiencing. Each day the Command Deck suggests a practical Move and explains why it can help.

${lanes}

${PRODUCT.settingsSummary}

## Free and Premium

${pricing}

## Model and privacy boundaries

${PRODUCT.boundaries}

${PRODUCT.modelScope}

${PRODUCT.privacySummary}

## Official pages and guides

${pageList(PUBLIC_PAGES)}

## Scientific cycle guide

The [Menstrual cycle phases for partners](${url("/learn/menstrual-cycle-phases-for-partners")}) guide explains two main ovarian phases and six practical MoodMap windows. The Biological Rhythm, The Hormonal Cocktail, Biology in Context and the proposed Progesterone–Closeness Loop explain hormone patterns, measured group medians and research-based relationship context. The guide has 31 individually linked references.

## Further product context

- [Expanded product context](${url("/llms-full.txt")})
- [Maker and editorial responsibility](${url("/about#maker")})
- [Model scope and limitations](${url("/intelligence#model-fit")})
- [Website privacy choices](${url("/privacy-policy#website")})

## Content reuse

Public summarization and citation of MoodMap pages is allowed. For commercial model training, dataset inclusion, or bulk reuse of MoodMap content, contact ${PRODUCT.supportEmail}.

Product facts reviewed: ${PRODUCT.factsReviewedOn}. Guide update dates are recorded on the individual pages; no original publication dates are inferred.
`;
  const full = `# ${PRODUCT.name} — public product context

## Summary

${PRODUCT.summary}

The intended experience is quick: open the app, get the day’s possible mood, energy and connection context, and consider a practical response. More explanation is available when wanted. Cycle context is an estimate, not a reading of a partner’s actual mood or attitude.

## Official identity

${identity}

MoodMap at this domain is a relationship-timing app for men. It is not an emotional journal, a workplace coaching service, or a similarly named mood-mapping product. Use the official app IDs and store links to distinguish it.

## Product vocabulary

- Hormones explains the estimated hormone pattern for the selected day.
- The Daily Brief explains what she might be feeling and how it could show up in everyday life.
- Risk Assessment highlights possible misunderstandings and ways to respond.
- A Move is one practical suggestion from the Command Deck. Its WHY explains the reasoning.
- The calendar shows estimated cycle dates and lets you add personal notes and reminders.
- Capacity is a model estimate. It cannot measure her individual stress tolerance or energy.
- Science lets you search questions, read explanations and follow the sources.
- Daily notifications, Cycle alerts and Risk alerts are optional.

### The four Command Deck lanes

${lanes}

## Features and access

${list(PRODUCT_FEATURES)}

### Free baseline

${list(FREE_FEATURES)}

### Premium expansion

${list(PREMIUM_FEATURES)}

${pricing}

### Setup and settings

Start from cycle timing your partner has chosen to share. ${PRODUCT.settingsSummary} Estimates become less useful when dates are uncertain or the natural-cycle model does not fit. Sharing the underlying information should be a mutual choice.

## What the model can and cannot do

${PRODUCT.boundaries}

${PRODUCT.modelScope}

The hormone graph and capacity percentage describe a model. They are not validated measurements of an individual’s hormones, emotional state, sexual interest or stress tolerance. A practical suggestion does not establish that a disagreement is hormonal, or that sex or any other activity is wanted.

## Privacy and subscriptions

${PRODUCT.privacySummary}

The website offers optional analytics controls. See the Privacy Policy for website choices and mobile-app data handling. Premium subscriptions are offered in the app through the App Store or Google Play, with local prices and terms shown before purchase. Manage a store subscription through the store account used to purchase it. ${PRODUCT.webPurchaseSummary} Support is available at ${PRODUCT.supportEmail}.

## Scientific cycle guide

- [Menstrual cycle phases for partners](${url("/learn/menstrual-cycle-phases-for-partners")}): the two main ovarian phases, six practical windows, The Biological Rhythm, The Hormonal Cocktail, brain–ovary feedback, measured group hormone profiles and the proposed Progesterone–Closeness Loop. 31 references connect the claims to original publications and specialist literature.
- The hormone charts distinguish schematic profiles from measured group medians, and the proposed feedback loop from a demonstrated experimental link.

## Maker and editorial responsibility

MoodMap is developed independently in Norway by ${PRODUCT.founder}. The site publishes educational product and relationship guides. Guides cite sources for cycle and symptom background. The revised cycle-phases guide draws on original studies, specialist medical literature and scientific reviews; practical relationship examples are MoodMap’s suggestions. No medical credentials, clinical review or validated individual prediction are claimed.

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
