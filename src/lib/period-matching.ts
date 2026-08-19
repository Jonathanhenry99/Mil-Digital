import type { ReportPeriod } from "./types";

function spanDays(period: ReportPeriod): number {
  const start = new Date(period.dateStart);
  const end = new Date(period.dateEnd);
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

function startDay(period: ReportPeriod): number {
  return new Date(period.dateStart).getDate();
}

function monthsBetween(a: ReportPeriod, b: ReportPeriod): number {
  const da = new Date(a.dateStart);
  const db = new Date(b.dateStart);
  return (da.getFullYear() - db.getFullYear()) * 12 + (da.getMonth() - db.getMonth());
}

// Finds the saved period that makes the most sense to compare `target`
// against: same length (e.g. both "1-18") and same starting day-of-month,
// from a different month — closest to "the same range last month" wins.
// Falls back to same length only, then to the most recently saved period.
export function findBestComparisonPeriod(
  target: ReportPeriod,
  allPeriods: ReportPeriod[]
): ReportPeriod | undefined {
  const others = allPeriods.filter((p) => p.id !== target.id);
  if (others.length === 0) return undefined;

  const targetSpan = spanDays(target);
  const targetStartDay = startDay(target);

  const score = (p: ReportPeriod) => {
    const diff = monthsBetween(target, p);
    if (diff === 0) return null; // same month, not a useful comparison partner
    const sameSpan = spanDays(p) === targetSpan;
    const sameStartDay = startDay(p) === targetStartDay;
    if (!sameSpan) return null;
    // Prefer the previous month (diff = 1), then closest by |diff|, and
    // reward matching the exact same starting day-of-month.
    return Math.abs(diff - 1) * 10 + (sameStartDay ? 0 : 5);
  };

  const ranked = others
    .map((p) => ({ p, s: score(p) }))
    .filter((x): x is { p: ReportPeriod; s: number } => x.s !== null)
    .sort((a, b) => a.s - b.s);

  if (ranked.length > 0) return ranked[0].p;

  return [...others].sort((a, b) => (a.dateStart < b.dateStart ? 1 : -1))[0];
}
