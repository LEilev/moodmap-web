// Run after npm run build, with Playwright Chromium installed. The checked-in
// cards are static assets. No browser is needed during build or in production.
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { JSDOM } from "jsdom";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CloudMoon, Droplet, Heart, Moon, Sprout, Sun, Sunset } from "lucide-react";
import { SHARE_CARDS } from "../src/lib/share-cards.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const data = async (file, mime) => `data:${mime};base64,${await readFile(resolve(root, file), "base64")}`;
const sans = await data("src/app/home-assets/dm-sans-latin-wght-normal.woff2", "font/woff2");
const serif = await data("src/app/home-assets/instrument-serif-latin-400-italic.woff2", "font/woff2");
const mark = await data("public/brand/moodmap-mark.png", "image/png");
const homeCard = {
  src: "/home/little-closer.jpg",
  label: "Period tracker for men",
  lines: ["Understand", "her cycle.", "Show up better."],
  art: "hug",
  tint: "#f5dfd5",
};
const icon = (Icon, props = {}) => renderToStaticMarkup(createElement(Icon, { size: 25, ...props }));

// Pull the final rendered SVG directly from each applicable component, including
// loops and nested icons. This keeps one source for the actual artwork.
async function fromBuilt(route, selector) {
  const file = resolve(root, ".next/server/app/" + route + ".html");
  const dom = new JSDOM(await readFile(file, "utf8"));
  const svg = dom.window.document.querySelector(selector)?.outerHTML;
  dom.window.close();
  if (!svg) throw new Error(`Missing illustration in ${file} for ${selector}`);
  return svg;
}

const webp = async (path) => `<img alt="" src="${await data("public/" + path + ".webp", "image/webp")}">`;
const art = {
  hug: await webp("home/little-closer"),
  pms: await webp("premium/pms"),
  date: await webp("premium/ovulation"),
  warmth: await fromBuilt("pro", '[data-phase-art="period"] svg'),
  chocolate: await fromBuilt("learn", '[data-art="chocolate"] svg[viewBox="0 0 216 216"]'),
  calendar: await fromBuilt("learn/best-period-tracking-apps-for-men", '[data-art="choice"] svg'),
  phones: await fromBuilt("learn/moodmap-vs-flo-for-partners", '[data-art="pair"] svg'),
  solo: await fromBuilt("learn/track-period-without-sharing-an-app", '[data-art="solo"] svg'),
};

const phases = [
  [Droplet, "#d97761", "#b53e28"], [Sprout, "#8da58b", "#46684b"],
  [Sun, "#e0ac55", "#965401"], [Sunset, "#7ba5af", "#35626d"],
  [Moon, "#b29eba", "#725580"], [CloudMoon, "#b34355", "#930f24"],
];

function orbit(path) {
  const cycle = path.endsWith("cycle-phases-for-partners");
  const segments = cycle ? phases : phases.filter(([Icon]) => Icon !== Sunset && Icon !== CloudMoon);
  const arc = 360 / segments.length;
  const start = cycle ? -arc / 2 : -arc;
  const stops = segments.map(([, line], i) =>
    `transparent ${i * arc + .6}deg, ${line} ${i * arc + .6}deg ${(i + 1) * arc - .6}deg, transparent ${(i + 1) * arc - .6}deg`
  );
  const icons = segments.map(([Icon, , ink], i) =>
    `<span style="--turn:${start + (i + .5) * arc}deg;color:${ink}">${icon(Icon)}</span>`
  );
  return `<div class="orbit" style="--arcs:conic-gradient(from ${start}deg,${stops.join(",")})">${icons.join("")}</div>`;
}

function template(path, { art: key, label, lines, tint }) {
  if (!art[key]) throw new Error("Unknown card art " + key);
  return `<!doctype html><html lang="en"><meta charset="utf-8">
    <style>
    @font-face{font-family:DM;src:url(${sans});font-weight:100 1000}
    @font-face{font-family:Instrument;src:url(${serif});font-style:italic;font-weight:400}
    *{box-sizing:border-box}
    body{margin:0;background:#f5f2e9;color:#16262c;font-family:DM,sans-serif}
    main{position:absolute;top:88px;left:70px;width:550px}
    header{display:flex;align-items:center;gap:11px;font-size:38px;letter-spacing:-2.1px;font-weight:780;margin-left:-5px}
    header img{width:54px;height:54px}
    p{display:flex;gap:10px;align-items:center;font-size:19px;text-transform:uppercase;letter-spacing:.098em;color:#b8422b;font-weight:760;margin:65px 0 19px}
    h1{font-size:86px;line-height:.98;margin:0;letter-spacing:-.071em;font-weight:730}
    h1 span,em{display:block;white-space:nowrap;width:max-content}
    em{font:italic 400 100px/.98 Instrument;color:#b8422b;letter-spacing:-.041em;word-spacing:.027em}
    aside{position:absolute;top:75px;right:80px;width:480px;height:480px;display:grid;place-items:center}
    .orbit,.orbit:before,.orbit span{position:absolute;border-radius:50%;inset:0}
    .orbit:before{content:"";background:var(--arcs);mask:radial-gradient(closest-side, transparent calc(100% - 4px), black calc(100% - 3px))}
    .orbit span{margin:auto;display:grid;place-items:center;width:51px;height:51px;background:#f5f2e9;box-shadow:0 0 0 4px #f5f2e9;border:1.5px solid currentColor;transform:rotate(var(--turn)) translateY(-238px) rotate(calc(-1 * var(--turn)))}
    figure{margin:0;border-radius:50%;height:420px;width:420px;display:grid;place-items:center;
      background:radial-gradient(#17272c15 .85px, transparent 1px) 0 0 / 6px 6px, ${tint}}
    figure > *{width:100%;display:block}
    figure.hug > *{width:88%}
    figure.chocolate > *{width:85%}
    figure.warmth > *{width:109%}
    .home figure{position:relative}
    .home figure img{width:84%;transform:translateY(-20px)}
    .home figcaption{position:absolute;bottom:57px;width:100%;text-align:center;font-size:10px;letter-spacing:.24em;text-transform:uppercase;font-weight:700}
    .home .orbit span:first-child{color:white!important;background:#b8422b;border-color:#b8422b}
    </style>
    <main><header><img alt="" src="${mark}">MoodMap</header>
    <p>${icon(Heart, {size: 19, fill: "currentColor"})}${label}</p>
    <h1><span>${lines[0]}</span><span>${lines[1]}</span><em>${lines[2]}</em></h1></main>
    <aside class="${path === "/" ? "home" : ""}">
      <figure class="${key}">${art[key]}${path === "/" ? "<figcaption>A little closer</figcaption>" : ""}</figure>
      ${orbit(path)}
    </aside>
    </html>`;
}

await mkdir(resolve(root, "public/og/share"), { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.route("**/*", (route) => route.abort());
  for (const [path, card] of Object.entries({ "/": homeCard, ...SHARE_CARDS })) {
    await page.setContent(template(path, card));
    await page.evaluate(async () => {
      await document.fonts.ready;
      if ([...document.fonts].some(font => font.status !== "loaded")) throw new Error("Missing font");
      await Promise.all([...document.images].map(image => image.decode()));
      const heading = document.querySelector("h1");
      const figure = document.querySelector("figure > *").getBoundingClientRect();
      if (figure.height < 245 || figure.width < 300) throw new Error("Missing or undersized artwork");
      const accent = heading.querySelector("em");
      const fit = (lines, el, size) => {
        const widest = Math.max(...lines.map(line => line.getBoundingClientRect().width));
        if (widest > 545) el.style.fontSize = Math.floor(545 * size / widest) + "px";
      };
      fit([...heading.querySelectorAll("span")], heading, 86);
      fit([accent], accent, 100);
      const box = accent.getBoundingClientRect();
      if (box.right > 617 || box.bottom > 570 || box.height < 56) throw new Error("Headline does not fit");
    });
    await page.screenshot({ path: resolve(root, "public" + card.src), type: "jpeg", quality: 92 });
    console.log(card.src);
  }
  // Keep previously shared URLs in sync with the current artwork.
  const cycleCard = SHARE_CARDS["/learn/menstrual-cycle-phases-for-partners"];
  await copyFile(resolve(root, "public" + homeCard.src), resolve(root, "public/og/moodmap-og.jpg"));
  await copyFile(resolve(root, "public" + cycleCard.src), resolve(root, "public/og/menstrual-cycle-phases-for-partners.jpg"));
} finally {
  await browser.close();
}
