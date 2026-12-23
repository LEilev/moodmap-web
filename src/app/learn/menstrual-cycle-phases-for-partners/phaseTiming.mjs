// Keep these limits and boundaries aligned with the app's cycleSetup,
// cycleTiming and phaseGenerator. The guide's fixed 28/5/5 illustration is separate.
export const settings = {
  cycle: { label: "Usual cycle length", min: 21, max: 38, initial: 28 },
  bleeding: { label: "Bleeding days", min: 1, max: 8, initial: 5 },
  pms: { label: "PMS window", min: 0, max: 10, initial: 3 },
};

export const defaults = Object.fromEntries(Object.entries(settings).map(([key, item]) => [key, item.initial]));

export function localDate(date = new Date()) {
  const pad = n => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Compare date labels on a fixed timeline, never elapsed time between local
// midnights (which may be 23 or 25 hours apart).
function calendarDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const ms = Date.parse(value + "T00:00:00Z");
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value) return NaN;
  return ms / 86400000;
}

export function estimatePhase(mode, value, lengths = defaults, today = localDate()) {
  if (value === "") return { error: mode === "date" ? "Choose the first day of her last period." : "Enter 0 if her period started today, or choose a date." };
  const elapsed = mode === "date" ? calendarDay(today) - calendarDay(value)
    : /^\d+$/.test(value) ? Number(value) : NaN;
  if (!Number.isSafeInteger(elapsed) || elapsed < 0) {
    return { error: mode === "date" ? "Choose today or an earlier date." : "Enter a whole number of days, starting at 0." };
  }
  for (const [key, field] of Object.entries(settings)) {
    const n = lengths[key];
    if (!Number.isInteger(n) || n < field.min || n > field.max) {
      return { error: "Use 21–38 days for cycle length, 1–8 for bleeding and 0–10 for the PMS window." };
    }
  }

  const { cycle, bleeding, pms } = lengths;
  const day = elapsed + 1;
  if (day > cycle) {
    return { error: "Has another period started? Enter its first day. If it hasn’t, this cycle may be longer than the estimate." };
  }
  const ovulation = cycle - 14;
  // Bleeding takes display priority on short cycles, without moving ovulation.
  if (day <= bleeding) return { day, window: "menstruation" };
  if (day < ovulation - 1) return { day, window: "follicular" };
  if (day <= ovulation + 1) return { day, window: "ovulation" };
  if (day <= ovulation + 4) return { day, window: "post-ovulation" };
  if (day <= cycle - pms) return { day, window: "luteal" };
  return { day, window: "pms" };
}
