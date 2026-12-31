import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { archiveUsage, mergeMonths } from "../scripts/archive-app-usage.mjs";
import { monthlyColumns } from "../scripts/usage-dashboard.mjs";

const now = Date.parse("2027-01-15T01:23:00Z");
const token = "k".repeat(40);
const env = {MM_METRICS_REPORT_TOKEN:token};
const sample = (n=5,date="2026-12-03")=>({
  date, platform:"android", version:"5.2.1", build:"169", source:"none", plan:"none",
  age:"unknown", event:"mm_qualified_offer", n, detail:"free",
});
const valid = async()=>Response.json({v:1,rows:[sample()]});
const fixture = async t=>{
  const home = await mkdtemp(join(tmpdir(),"mm-archive-"));
  t.after(()=>rm(home,{recursive:true,force:true}));
  const dir = join(home,"MoodMap-rapporter");
  return {dir, apply:(request=valid)=>archiveUsage({home,now,env,request})};
};
const header = monthlyColumns.join(";");
const line = (month, fields={}, key=["android","5.2.1","169"]) =>
  [month, ...key, ...monthlyColumns.slice(4).map(name=>fields[name]??"")].join(";");

test("a single read covers HTML and monthly KPI archive with replay-safe updates",async t=>{
  const {apply}=await fixture(t);
  const calls=[];
  const [csv,html] = await apply(async(url,init)=>{
    calls.push(url);
    assert.equal(init.headers.Authorization, "Bearer "+token);
    return valid();
  });
  assert.equal(calls.length,1);
  assert.match(calls[0],/days=90&end=2027-01-15$/);
  const old=await readFile(csv,"utf8");
  assert.match(old,/2026-12;android;5\.2\.1;169/);
  assert.doesNotMatch(old,/mm_qualified|free|2026-12-03/);
  const view=await readFile(html,"utf8");
  assert.match(view,/<!doctype html>/);
  assert.ok(!view.includes(token) && !old.includes(token));
  await apply();
  assert.equal(old,await readFile(csv,"utf8"));
  await apply(async()=>Response.json({v:1,rows:[]}));
  assert.equal(old,await readFile(csv,"utf8"));
});

test("oversized windows have one shared split and partial or conflicting reads cannot replace saved reports",async t=>{
  const {apply}=await fixture(t);
  let calls=0;
  const paths = await apply(async url=>{
    calls++;
    const params = new URL(url).searchParams;
    if (params.get("days")==="90") return new Response(null,{status:413});
    return Response.json({v:1,rows:[sample(10,params.get("end"))]});
  });
  assert.equal(calls,3);
  const all = ()=>Promise.all(paths.map(p=>readFile(p,"utf8")));
  const before = await all();
  for (const request of [
    async()=>new Response(null,{status:503}),
    async()=>Response.json({v:1,rows:[sample(),sample(-1)]}),
    async()=>Response.json({v:1,rows:[sample(1,"2026-12-01")]}),
  ]) {
    await assert.rejects(apply(request));
    assert.deepEqual(await all(),before);
  }
});

test("refuses unrelated files, an active writer, or an edited archive even at a valid row boundary",async t=>{
  const {apply,dir}=await fixture(t);
  await mkdir(dir);
  const lock=join(dir,".moodmap.lock");
  await writeFile(lock,"busy");
  await assert.rejects(apply(),/låst/);
  await rm(lock);
  const foreign=join(dir,"MoodMap.html");
  await writeFile(foreign,"not an archive");
  await assert.rejects(apply(),/uten kontrollfil/);
  assert.equal(await readFile(foreign,"utf8"),"not an archive");
  await rm(foreign);
  const [csv] = await apply();
  await writeFile(csv,header);
  await assert.rejects(apply(),/endret/);
  assert.equal(await readFile(csv,"utf8"),header);
});

test("rolling window, mature cross-build retention upsert, delimiter and shape validation",()=>{
  const k=["android","all","all"];
  const older = line("2024-12",{paywall_views:2});
  const oldest = line("2025-01",{paywall_views:4});
  const base = line("2026-12",{d1_base:9,d1_returned:0},k);
  const mature = line("2026-12",{d30_base:9,d30_returned:3},k);
  const before=[header,older,oldest,base].join("\n");
  assert.equal(mergeMonths(before,header+"\n"+mature,now),
    [header,oldest,line("2026-12",{d1_base:9,d1_returned:0,d30_base:9,d30_returned:3},k)].join("\n"));
  for (const row of [
    mature.slice(0,-1), mature+"\n"+mature, base.replace("all;all","all;168"),
    line("2026-12",{d1_base:9,d1_returned:10},k),line("2027-01",{paywall_views:1}),
    line("2026-12",{paywall_views:"=1+1"}),line("2026-12",{paywall_views:"-1"}),
  ]) assert.throws(()=>mergeMonths(before,header+"\n"+row,now));
});

test("R5 migrates R4 data without inventing MAU values and validates the complete tier before merge",()=>{
  const oldLength = monthlyColumns.indexOf("MAU_FREE_ACTIVE");
  assert.equal(oldLength,33);
  const old = str => str.split(";").slice(0,oldLength).join(";");
  const all=["android","all","all"];
  const oldMonth = line("2026-11", {paywall_views:11});
  const base = line("2026-12", {d1_base:5,d1_returned:3}, all);
  const previous = [header,oldMonth,base].map(old).join("\n");
  const data = Object.fromEntries(monthlyColumns.filter(k=>k.startsWith("MAU_FREE_")).map(k=>[k,0]));
  Object.assign(data,{MAU_FREE_ACTIVE:15,MAU_FREE_NEW:4,MAU_FREE_RETURNING:11,MAU_FREE_WHY:6});
  const current = header+"\n"+line("2026-12",data,all);
  const next = mergeMonths(previous,current,now);
  assert.equal(next,[header,oldMonth,line("2026-12",{...data,d1_base:5,d1_returned:3},all)].join("\n"));
  assert.equal(mergeMonths(next,current,now),next);
  for (const bad of [{MAU_FREE_ACTIVE:12},{MAU_FREE_WHY:16},{MAU_FREE_NEW:""},{MAU_TEST_WHY:2}]) {
    assert.throws(()=>mergeMonths(next,header+"\n"+line("2026-12",{...data,...bad},all),now));
  }
  assert.throws(()=>mergeMonths(previous+";",current,now));
  assert.throws(()=>mergeMonths(previous,header+"\n"+line("2026-12",data),now));
});

test("R5 90-day archive splits 413s repeatedly, validates each page and preserves a single cross-build MAU",async t=>{
  const {apply} = await fixture(t);
  const calls = new Set();
  const request = async url=>{
    assert.equal(calls.has(url),false);
    calls.add(url);
    const params = new URL(url).searchParams;
    const days = +params.get("days"), end = Date.parse(params.get("end"));
    if (days * 220 > 9000) return new Response(null,{status:413});
    const rows = [];
    for (let i=0; i<days; i++) {
      const date = new Date(end - i * 86400000).toISOString().slice(0,10);
      for (let build = 1; build<=11; build++) for(const detail of ["tier_free","tier_premium","tier_trial","tier_unknown","tier_test"]) {
        for (const metric of ["active","new","installed","move"]) {
          rows.push({...sample(1,date),source:"r5_month",detail,build:String(build),event:"mm_unique_"+metric});
        }
      }
    }
    return Response.json({v:1,rows});
  };
  const [csv, html]=await apply(request);
  assert.equal(calls.size,7);
  const lines=(await readFile(csv,"utf8")).split("\n");
  assert.equal(lines.length,3);
  const dec=lines.find(s=>s.startsWith("2026-12;android;all;all;")).split(";");
  for (const column of ["MAU_FREE_ACTIVE","MAU_FREE_NEW","MAU_FREE_INSTALLED","MAU_PREMIUM_MOVE","MAU_TEST_ACTIVE"]) {
    assert.equal(+dec[monthlyColumns.indexOf(column)],31 * 11);
  }
  assert.match(await readFile(html,"utf8"),/2026-12-01 – 2026-12-31 · Avsluttet<span>1\s364 aktive/);
});
