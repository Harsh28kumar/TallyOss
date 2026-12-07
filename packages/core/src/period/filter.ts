/** Testing dates against the bounds of a period. */

import type { Period } from "./types.js";

/**
 * True when `date` is on or before `bound`; an omitted bound is unbounded, so
 * the answer is true. Plain string comparison is correct for ISO dates.
 */
export function isOnOrBefore(date: string, bound?: string): boolean {
  return bound === undefined || date <= bound;
}

/**
 * True when `date` is strictly before `bound`; an omitted bound is unbounded,
 * so the answer is true. Used to find what was carried into a period.
 */
export function isBefore(date: string, bound?: string): boolean {
  return bound === undefined || date < bound;
}

/**
 * True when `date` falls inside the period. Both bounds are inclusive: a
 * voucher dated exactly on `from` or exactly on `to` belongs to the period,
 * matching how a financial year "1 April to 31 March" includes both days.
 */
export function isWithinPeriod(date: string, period?: Period): boolean {
  const from = period?.from;
  return (from === undefined || date >= from) && isOnOrBefore(date, period?.to);
}
