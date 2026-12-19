// Validate the exported HTML before hydration, the way a text reader sees it.
// npm run seo:check uses the production build. --live checks the published domain.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { JSDOM } from "jsdom";
import nextConfig from "../next.config.mjs";
import { CONTENT_UPDATES, PRODUCT, PUBLIC_PAGES } from "../src/lib/product.js";
import { SHARE_CARDS } from "../src/lib/share-cards.js";
import { buildPublicContent } from "./sync-public-content.mjs";

const live = process.argv.includes("--live");
const root = fileURLToPath(new URL("../", import.meta.url));
const origin = PRODUCT.siteUrl;
const paths = PUBLIC_PAGES.map(p => p.path);
const pages = new Map();
const titles = new Set();
const descriptions = new Set();
const counts = { pages: 0, articles: 0, links: 0, internal: 0, anchors: 0, schemas: 0,
  citations: 0, faq: 0, previews: 0, redirects: 0 };
const previewFiles = new Set();
const textLinks = new Set();
const textMirrors = new Set();
const appPages = new Set(["/", "/about", "/pro", "/intelligence", "/learn/period-tracking-for-men"]);
const retiredOrDuplicatedName = /MoodMap[: –-]+(?:Relationship\s+Timing|Menstrual Cycle App for Men)|for Men\s+for Men/i;
// The reader turns a bracketed range like [18–20] into three numbered links.
const normalize = s => s.replace(/\[([\d, –-]+)\]/g, (_, group) => {
  const numbers = group.split(",").flatMap(part => {
    const [first, last = first] = part.trim().split(/[–-]/).map(Number);
    assert.ok(first && last >= first && last < 1000, "Invalid citation range");
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  });
  return "[" + numbers.join(", ") + "]";
}).replace(/\s+/g, " ").trim();
const absolute = path => new URL(path, origin).href;

async function published(path) {
  const url = new URL(path, origin);
  assert.equal(url.origin, origin);
  return fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000) });
}

async function read(path, html = false) {
  if (!live) {
    const file = html ? ".next/server/app" + (path === "/" ? "/index" : path) + ".html" : "public" + path;
    return readFile(resolve(root, file), "utf8");
  }
  const response = await published(path);
  assert.equal(response.status, 200, path + " HTTP " + response.status);
  if (html) assert.doesNotMatch(response.headers.get("x-robots-tag") || "", /noindex|nosnippet/i, path);
  return response.text();
}

for (const [file, expected] of buildPublicContent()) {
  const path = file.slice("public".length);
  if (path.endsWith(".txt")) {
    textMirrors.add(path);
    assert.doesNotMatch(expected, retiredOrDuplicatedName, path);
    for (const [, href] of expected.matchAll(/\]\((https:\/\/[^)]+)\)/g)) textLinks.add(href);
  }
  assert.equal((await read(path)).replaceAll("\r\n", "\n").trim() === expected.trim(), true,
    path + " differs from current public content");
}
assert.deepEqual(textMirrors, new Set(["/llms.txt", "/.well-known/llms.txt", "/llms-full.txt"]));
const robots = await read("/robots.txt");
assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
for (const bot of ["Googlebot", "Bingbot", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"]) {
  const section = robots.split(/\r?\n\s*\r?\n/).find(block => block.split(/\r?\n/).includes("User-agent: " + bot));
  assert.ok(section && /^Allow: \/\s*$/m.test(section), "Check public access for " + bot);
  for (const [, prefix] of section.matchAll(/^Disallow:\s*(\/\S*)/gm)) {
    assert.ok(paths.every(path => !path.startsWith(prefix)), bot + " blocked at " + prefix);
  }
}

for (const path of paths) {
  const url = absolute(path);
  const source = await read(path, true);
  assert.doesNotMatch(source, retiredOrDuplicatedName, "Stale product name on " + path);
  const dom = new JSDOM(source, { url });
  const doc = dom.window.document;
  const all = selector => [...doc.querySelectorAll(selector)];
  const meta = selector => {
    const nodes = all(selector);
    assert.equal(nodes.length, 1, path + " expects one " + selector);
    return nodes[0].content;
  };
  assert.equal(all("main h1").length, 1, path);
  assert.equal(all('link[rel="canonical"]').length, 1, path);
  assert.equal(doc.querySelector('link[rel="canonical"]').href, url, path);
  const directives = meta('meta[name="robots"]');
  assert.doesNotMatch(directives, /noindex|nosnippet/i, path);
  assert.match(directives, /max-image-preview:large/, path);
  assert.equal(meta('meta[name="application-name"]'), PRODUCT.name, path);
  assert.equal(meta('meta[property="og:site_name"]'), PRODUCT.brand, path);
  assert.equal(meta('meta[name="twitter:title"]'), doc.title, path);
  assert.ok(doc.querySelector("footer")?.textContent.includes(PRODUCT.name), path);
  if (path === "/") assert.equal(doc.title, PRODUCT.name);
  if (path === "/about") {
    assert.equal(doc.title, "About " + PRODUCT.name);
    assert.ok(doc.querySelector('main a[href="/llms.txt"]'), "Missing public product facts");
  }
  const description = meta('meta[name="description"]');
  assert.ok(doc.title && !titles.has(doc.title), "Missing or duplicate title at " + path);
  assert.ok(description && !descriptions.has(description), "Missing or duplicate description at " + path);
  titles.add(doc.title);
  descriptions.add(description);
  assert.equal(absolute(meta('meta[property="og:url"]')), url);
  assert.equal(meta('meta[property="og:title"]'), doc.title);
  assert.equal(meta('meta[property="og:description"]'), description);
  const preview = meta('meta[property="og:image"]');
  assert.equal(preview, absolute(SHARE_CARDS[path]?.src ?? "/home/little-closer.jpg"), path);
  assert.equal(meta('meta[name="twitter:image"]'), preview);
  assert.ok(meta('meta[property="og:image:alt"]')?.length > 8, path);
  previewFiles.add(new URL(preview).pathname);
  const links = all('a[href]').map(a => a.href);
  const ids = all('[id]').map(e => e.id);
  assert.equal(new Set(ids).size, ids.length, "Duplicate HTML IDs on " + path);
  pages.set(path, { ids: new Set(ids), links });
  counts.pages++;
  counts.links += links.length;
  const data = all('script[type="application/ld+json"]').map(node => JSON.parse(node.textContent));
  counts.schemas += data.length;
  for (const type of ["Organization", "WebSite"]) assert.equal(data.filter(o => o["@type"] === type).length, 1, path);
  const website = data.find(o => o["@type"] === "WebSite");
  assert.equal(website.name, PRODUCT.brand, path);
  assert.equal(website.alternateName, PRODUCT.name, path);
  assert.equal(website.about?.["@id"], origin + "#mobile-application", path);
  const apps = data.filter(o => o["@type"] === "MobileApplication");
  if (appPages.has(path)) assert.equal(apps.length, 1, path);
  for (const app of apps) {
    assert.equal(app["@id"], website.about["@id"], path);
    assert.equal(app.name, PRODUCT.name, path);
    assert.equal(app.alternateName, PRODUCT.brand, path);
    for (const key of ["installUrl", "sameAs"]) {
      assert.deepEqual(new Set(app[key]), new Set([PRODUCT.appStoreUrl, PRODUCT.playStoreUrl]), path);
    }
  }
  if (path === "/learn") {
    const expected = paths.filter(p => p.startsWith("/learn/")).map(absolute);
    const visible = all("main a[href]").map(a => a.href).filter(href => href.startsWith(absolute("/learn/")));
    assert.equal(visible.length, expected.length, "Each guide needs one link on /learn");
    assert.deepEqual(new Set(visible), new Set(expected), "The guide index must match the sitemap");
    const collection = data.find(o => o["@type"] === "CollectionPage");
    assert.equal(collection?.url, url);
    assert.equal(collection.dateModified, CONTENT_UPDATES[path]);
    assert.equal(collection.description, description);
    const list = collection.mainEntity;
    assert.equal(list["@type"], "ItemList");
    assert.equal(list.numberOfItems, expected.length);
    assert.deepEqual(list.itemListElement.map(entry => [entry.position, entry.item.url]),
      visible.map((href, i) => [i + 1, href]), "CollectionPage must match guide links in reading order");
  }
  if (path.startsWith("/learn/")) {
    const article = data.find(o => o["@type"] === "Article");
    assert.equal(article?.url, url);
    assert.equal(article?.image, preview);
    assert.equal(article?.dateModified, CONTENT_UPDATES[path]);
    assert.equal(article?.publisher?.["@id"], origin + "#organization");
    assert.ok(links.includes(article.author.url), "Author link missing on " + path);
    assert.ok(article.citation.length > 0, path);
    for (const ref of article.citation) {
      assert.ok(links.includes(absolute(ref.url ?? ref)), "Unlinked citation in " + path);
      counts.citations++;
    }
    const faq = data.find(o => o["@type"] === "FAQPage");
    const questions = all("#questions details summary").map(el => normalize(el.textContent));
    assert.deepEqual(faq.mainEntity.map(q => normalize(q.name)), questions, path);
    const answers = all("#questions details p").map(el => normalize(el.textContent));
    assert.deepEqual(faq.mainEntity.map(q => normalize(q.acceptedAnswer.text)), answers, path);
    counts.faq += questions.length;
    counts.articles++;
  }
  dom.window.close();
}

const incoming = new Map(paths.map(p => [p, new Set()]));
function checkTarget(source, href) {
  const target = new URL(href, origin);
  if (target.origin !== origin) return;
  const { pathname, hash } = target;
  if (textMirrors.has(pathname)) {
    assert.ok(!hash && !target.search, source + " → " + pathname);
    counts.internal++;
    return;
  }
  if (!pages.has(pathname)) {
    assert.ok(pathname === "/account" || pathname.startsWith("/illustrations/"), source + " → " + pathname);
    return;
  }
  if (hash) {
    assert.ok(pages.get(pathname).ids.has(decodeURIComponent(hash.slice(1))), source + " → " + href);
    counts.anchors++;
  }
  if (source !== pathname && pages.has(source)) incoming.get(pathname).add(source);
  counts.internal++;
}
for (const [path, { links }] of pages) for (const link of links) checkTarget(path, link);
for (const href of textLinks) checkTarget("Public text", href);
for (const [path, sources] of incoming) assert.ok(sources.size > 0, "Orphaned page " + path);
for (const { source, destination, permanent } of await nextConfig.redirects()) {
  if (!source.startsWith("/learn/") && !["/premium", "/how-moodmap-works"].includes(source)) continue;
  assert.ok(permanent && !pages.has(source), source);
  checkTarget(source, destination);
  if (live) {
    const response = await published(source);
    assert.ok([301, 308].includes(response.status), source + " HTTP " + response.status);
    assert.ok(response.headers.has("location"), source);
    assert.equal(absolute(response.headers.get("location")), absolute(destination), source);
    await response.body?.cancel();
  }
  counts.redirects++;
}
for (const path of previewFiles) {
  const bytes = live ? Buffer.from(await (await published(path)).arrayBuffer()) : await readFile(resolve(root, "public" + path));
  const start = bytes.indexOf(Buffer.from([0xff, 0xc0]));
  const frame = start < 0 ? bytes.indexOf(Buffer.from([0xff, 0xc2])) : start;
  assert.ok(frame >= 0 && bytes.readUInt16BE(frame + 5) === 630 && bytes.readUInt16BE(frame + 7) === 1200, path);
  counts.previews++;
}
console.log(live ? "Live metadata verified" : "Production build metadata verified", counts);
