/** The shape of a reporting period. */

/**
 * An inclusive date range. Either bound may be omitted, meaning unbounded on
 * that side; omitting both means "all time".
 *
 * Bounds are ISO `YYYY-MM-DD` strings. ISO dates are zero-padded and ordered
 * year, month, day, so comparing them as plain strings gives the same answer
 * as comparing the dates themselves. That is why no Date objects (and no
 * time-zone questions) are involved.
 */
export interface Period {
  readonly from?: string;
  readonly to?: string;
}
