/**
 * The launch month's real deadline: midnight in Los Angeles at the end of the
 * current month, when that month's spots close and the next month's open.
 * Pure (no React), so the server page and the client countdown share it.
 */
const TZ = "America/Los_Angeles";

function laParts(d: Date) {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(d);
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { y: g("year"), mo: g("month"), d: g("day"), h: g("hour"), mi: g("minute"), s: g("second") };
}

/** Epoch ms of the first instant of next month, Los Angeles time. */
export function monthEndLA(now = new Date()): number {
  const p = laParts(now);
  // p.mo is 1-based, so as a 0-based index it already points at next month
  const guess = Date.UTC(p.y, p.mo, 1, 0, 0, 0);
  const q = laParts(new Date(guess));
  const offset = Date.UTC(q.y, q.mo - 1, q.d, q.h, q.mi, q.s) - guess;
  return guess - offset;
}

/** "Nov 30": the last day a deposit still lands in the current month. */
export function lastDayLabel(now = new Date()): string {
  return new Date(monthEndLA(now) - 3600_000).toLocaleDateString("en-US", { timeZone: TZ, month: "short", day: "numeric" });
}

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
/** A small count spelled out: 3 -> "Three". */
export const word = (n: number) => WORDS[n] ?? String(n);
