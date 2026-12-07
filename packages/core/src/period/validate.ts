/** Validating a reporting period before a report uses it. */

import { assertValidDateIn } from "../voucher/date.js";
import type { Period } from "./types.js";

/**
 * Asserts every bound present is a real calendar date and that the period
 * does not end before it starts. A single-day period (`from === to`) is valid.
 * Reports call this first, so a typo fails loudly instead of silently
 * producing an empty or wrong statement.
 * @throws if a bound is malformed, not a real date, or `from` is after `to`.
 */
export function assertValidPeriod(period?: Period): void {
  const from = period?.from;
  const to = period?.to;
  if (from !== undefined) assertValidDateIn(from, "period.from");
  if (to !== undefined) assertValidDateIn(to, "period.to");
  if (from !== undefined && to !== undefined && from > to) {
    throw new Error(`Invalid period: from ${JSON.stringify(from)} is after to ${JSON.stringify(to)}`);
  }
}
