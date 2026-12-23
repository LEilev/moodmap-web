import test from "node:test";
import assert from "node:assert/strict";
import { defaults, estimatePhase, localDate } from "../src/app/learn/menstrual-cycle-phases-for-partners/phaseTiming.mjs";

const days = (elapsed, settings = defaults) => estimatePhase("days", String(elapsed), settings);

test("All supported settings give exactly one window per day, including overlaps and empty intervals", () => {
  let combinations = 0, total = 0;
  for (let cycle = 21; cycle <= 38; cycle++) {
    for (let bleeding = 1; bleeding <= 8; bleeding++) {
      for (let pms = 0; pms <= 10; pms++) {
        const ranges = [
          ["menstruation", 1, bleeding],
          ["follicular", bleeding + 1, cycle - 16],
          ["ovulation", Math.max(bleeding + 1, cycle - 15), cycle - 13],
          ["post-ovulation", cycle - 12, cycle - 10],
          ["luteal", cycle - 9, cycle - pms],
          ["pms", cycle - pms + 1, cycle],
        ];
        const durations = { cycle, bleeding, pms };
        for (let day = 1; day <= cycle; day++) {
          const match = ranges.filter(([, start, end]) => day >= start && day <= end);
          assert.equal(match.length, 1);
          assert.deepEqual(days(day - 1, durations), { day, window: match[0][0] });
          total++;
        }
        assert.match(days(cycle, durations).error, /another period/);
        combinations++;
      }
    }
  }
  assert.deepEqual([combinations, total], [1584, 46728]);
});

test("Day one, the 28/5/5 illustration, the app default and extreme settings stay distinct", () => {
  assert.deepEqual(defaults, { cycle: 28, bleeding: 5, pms: 3 });
  for (const [ago, window] of [[0, "menstruation"], [7, "follicular"], [12, "ovulation"], [15, "post-ovulation"], [18, "luteal"], [25, "pms"], [27, "pms"]]) {
    assert.deepEqual(days(ago), { day: ago + 1, window });
  }
  for (const ago of [23, 24]) {
    assert.equal(days(ago).window, "luteal");
    assert.equal(days(ago, { ...defaults, pms: 5 }).window, "pms");
  }
  const short = { cycle: 21, bleeding: 8, pms: 0 };
  assert.equal(days(7, short).window, "menstruation");
  assert.equal(days(8, short).window, "post-ovulation");
  assert.equal(days(20, short).window, "luteal");
  assert.equal(days(28, { cycle: 38, bleeding: 1, pms: 10 }).window, "pms");
});

test("Calendar labels cross midnight, leap days and clock changes without an elapsed-hours offset", () => {
  assert.equal(localDate(new Date(2026, 0, 1, 0, 2)), "2026-01-01");
  for (const [start, today, elapsed] of [
    ["2026-01-01", "2026-01-01", 0], ["2025-12-26", "2026-01-02", 7],
    ["2024-02-28", "2024-03-01", 2], ["2024-02-29", "2024-03-01", 1],
    ["2026-03-28", "2026-03-30", 2], ["2026-10-24", "2026-10-26", 2],
  ]) assert.deepEqual(estimatePhase("date", start, defaults, today), days(elapsed));
});

test("Reject missing, malformed, future and expired entries instead of silently assuming a new cycle", () => {
  for (const value of ["", " ", "-1", "+3", "0.5", "1e1", "1d", "28", "9007199254740992"]) {
    assert.ok(days(value).error);
  }
  for (const date of ["", "2026-02-29", "2026-03-02", "2026-2-15", "2026-01-01"]) {
    assert.ok(estimatePhase("date", date, defaults, "2026-03-01").error);
  }
  for (const invalid of [{ cycle: 20 }, { cycle: 39 }, { cycle: 25.5 }, { bleeding: 0 }, { bleeding: 9 }, { pms: -1 }, { pms: 11 }]) {
    assert.match(days(7, { ...defaults, ...invalid }).error, /21–38/);
  }
});
