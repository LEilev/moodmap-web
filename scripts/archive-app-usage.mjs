#!/usr/bin/env node
// Local use only. Run from moodmap-web each month, never as a public route.
import { createHash, randomUUID } from "node:crypto";
import { lstat, mkdir, open, readFile, rename, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { run } from "./report-app-usage.mjs";
import { legacyColumns, monthlyColumns } from "./usage-dashboard.mjs";
import { validMonthlyValues } from "./unique-usage.mjs";

const help = [
  "Kjør node scripts/archive-app-usage.mjs én gang i måneden fra moodmap-web.",
  "Kjør helst rundt den 15. slik at tidligere startuker får med 30 dagers retur.",
  "Leser de siste 90 UTC-dagene med MM_METRICS_REPORT_TOKEN fra miljøet.",
  "Lagrer MoodMap.html og maaneder.csv i MoodMap-rapporter under hjemmemappen.",
  "Beholder inntil 24 avsluttede UTC-måneder. Retur følger startuken på tvers av bygg.",
  "MAU teller månedens aktive installasjoner etter første tilgangsstatus, med egen gruppe for test.",
  "Hver kjøring oppdaterer rapporten lokalt. Tidligere hull utenfor serverens 90 dager kan ikke fylles.",
  "Behold kontrollfilen. Bruk en kopi hvis du skal redigere regnearket.",
].join("\n");
const files = ["maaneder.csv", "MoodMap.html"];
const manifestName = ".moodmap-kontroll.json";
const header = monthlyColumns.join(";");
const boundary = monthlyColumns.indexOf("d1_base");
const stamp = now => new Date(now).toISOString().slice(0, 7);
const validBuild = /^(?:unknown|\d{1,10}(?:\.\d{1,10}){0,2})$/;
const digest = data => data === null ? null : createHash("sha256").update(data).digest("hex");
class ArchiveError extends Error {}
function check(value, message = "Ugyldig eller ufullstendig arkiv. Ingen nye tall er lagt inn.") {
  if (!value) throw new ArchiveError(message);
}
function parse(text, now) {
  const [first, ...lines] = text.split("\n");
  const legacy = first === legacyColumns.join(";");
  check(legacy || first === header);
  const result = new Map();
  for (const line of lines) {
    const row = line.split(";");
    if (legacy) {
      check(row.length === legacyColumns.length);
      while (row.length < monthlyColumns.length) row.push("");
    }
    const [month, platform, version, build] = row;
    const key = row.slice(0, 4).join(";");
    check(row.length === monthlyColumns.length && !result.has(key));
    check(/^\d{4}-(?:0[1-9]|1[0-2])$/.test(month) && month < stamp(now));
    check(platform === "android" || platform === "ios");
    const returns = version === "all" && build === "all";
    check(returns || (/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(version)
      && build.length <= 20 && validBuild.test(build)));
    check(row.slice(4).some(Boolean));
    for (let i=4; i<row.length; i++) {
      if (!row[i]) continue;
      check((i >= boundary) === returns && /^(?:0|[1-9]\d*)$/.test(row[i]) && Number.isSafeInteger(+row[i]));
    }
    if (returns) check(validMonthlyValues(row.slice(legacyColumns.length)));
    if (returns) for (let i=boundary; i<legacyColumns.length; i+=2) {
      check((!row[i] && !row[i+1]) || (row[i+1] && +row[i] > 0 && +row[i+1] <= +row[i]));
    }
    result.set(key, row);
  }
  return result;
}

export function mergeMonths(previous, current, now) {
  const archive = parse(previous ?? header, now);
  const latest = parse(current, now);
  const cutoff = new Date(stamp(now) + "-01T00:00:00Z");
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - 2);
  for (const [key,row] of latest) {
    const saved = archive.get(key);
    if (saved) {
      for (let i=4; i<row.length; i++) {
        if (!row[i]) row[i] = saved[i];
        else check(+row[i] >= +saved[i], "En ferdig måned har færre treff enn før. Kontroller datagrunnlaget.");
      }
    }
    archive.set(key,row);
  }
  const keys = [...archive.keys()].filter(key=>key.slice(0,7) >= stamp(cutoff)).sort();
  return [header, ...keys.map(key=>archive.get(key).join(";"))].join("\n");
}

async function readSafe(path) {
  const stat = await lstat(path).catch(error => {
    if (error.code !== "ENOENT") throw error;
    return null;
  });
  if (!stat) return null;
  check(stat.isFile() && stat.nlink === 1);
  return readFile(path);
}
async function atomicWrite(path, bytes, expected) {
  const tmp = path + "." + randomUUID() + ".tmp";
  const handle = await open(tmp, "wx", 0o600);
  try {
    try {
      await handle.writeFile(bytes);
      await handle.sync();
    } finally { await handle.close(); }
    check(digest(await readSafe(path)) === expected && digest(await readSafe(tmp)) === digest(bytes),
      "En fil ble endret under kjøringen. Kontroller mappen før du prøver igjen.");
    await rename(tmp, path);
  } finally {
    await unlink(tmp).catch(error => { if (error.code !== "ENOENT") throw error; });
  }
}

// A pending manifest authenticates either complete file across each rename.
// An interrupted operation can be resumed. Never adopt unrelated files,
// even if a truncated CSV happens to end on a structurally valid row.
function verify(bytes, values) {
  if (!bytes) return check(values.every(value=>value === null),
    "Det finnes allerede filer uten kontrollfil. Flytt dem til et trygt sted før første kjøring.");
  const meta = JSON.parse(bytes.toString("utf8"));
  check(meta.type === "moodmap-months-v1" && Object.keys(meta).length === 2);
  check(Array.isArray(meta.hashes) && meta.hashes.length === files.length);
  for (const [index,value] of values.entries()) {
    const accepted = meta.hashes[index];
    check(Array.isArray(accepted) && [1,2].includes(accepted.length)
      && accepted.every(h=>h === null || typeof h === "string" && /^[a-f0-9]{64}$/.test(h))
      && accepted.includes(digest(value)), "En rapportfil mangler eller er endret. Gjenopprett originalen fra sikkerhetskopien.");
  }
}
const manifest = hashes => Buffer.from(JSON.stringify({type:"moodmap-months-v1",hashes}));

// Reuse the validated window(s), including any 413 splits. The second
// projection gets no new network access and cannot mix different reads.
function snapshot(request) {
  const cache = new Map();
  return async (url, init) => {
    if (!cache.has(url)) {
      const response = await request(url, init);
      const {status,redirected,url:finalUrl} = response;
      let data;
      cache.set(url, {status, redirected, url:finalUrl, json: ()=>data ??= response.json()});
    }
    return cache.get(url);
  };
}

export async function archiveUsage({home=homedir(), now=Date.now(), env=process.env, request=fetch}={}) {
  const dir = join(home, "MoodMap-rapporter");
  await mkdir(dir, {mode:0o700}).catch(error=>{ if (error.code !== "EEXIST") throw error; });
  check((await lstat(dir)).isDirectory());
  const lock = join(dir, ".moodmap.lock");
  const owner = await open(lock, "wx", 0o600).catch(error=>{
    if (error.code === "EEXIST") throw new ArchiveError("Arkivet er låst. Kontroller at ingen kjøring pågår før du fjerner .moodmap.lock.");
    throw error;
  });
  try {
    const paths = files.map(name=>join(dir,name));
    const control = join(dir,manifestName);
    const previous = await Promise.all(paths.map(readSafe));
    const saved = await readSafe(control);
    verify(saved, previous);
    const shared = snapshot(request);
    const monthly = await run(["--monthly"], env, shared, now);
    const html = await run(["--days","90","--dashboard"], env, shared, now);
    const csv = mergeMonths(previous[0]?.toString("utf8"), monthly, now);
    const next = [Buffer.from(csv), Buffer.from(html)];
    const pending = manifest(next.map((value,i)=>[digest(previous[i]),digest(value)]));
    await atomicWrite(control,pending,digest(saved));
    for (const [i, path] of paths.entries()) await atomicWrite(path,next[i],digest(previous[i]));
    await atomicWrite(control,manifest(next.map(value=>[digest(value)])),digest(pending));
    return paths;
  } finally {
    await owner.close();
    await unlink(lock);
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    if (process.argv.length === 3 && process.argv[2] === "--help") console.log(help);
    else {
      check(process.argv.length === 2, help);
      check(process.env.MM_METRICS_REPORT_TOKEN, "Sett MM_METRICS_REPORT_TOKEN i miljøet først.");
      const paths = await archiveUsage();
      console.log("Lokale rapporter oppdatert i MoodMap-rapporter under hjemmemappen.");
      console.log(paths.map(path=>basename(path)).join(" · "));
    }
  } catch (error) {
    console.error(error instanceof ArchiveError ? error.message : "Kunne ikke oppdatere arkivet. Kontroller tilgang, rapportnøkkel og forbindelse.");
    process.exitCode=1;
  }
}
