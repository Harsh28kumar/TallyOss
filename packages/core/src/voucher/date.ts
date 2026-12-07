/** Date validation, shared by vouchers and by report periods. */

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Asserts the date is a real calendar date in YYYY-MM-DD form, so that
 * "2026-02-30" is rejected rather than rolling forward into March. `context`
 * names what the date belongs to and is spliced into the message
 * (for example `voucher "J1"` or `period.from`).
 * @throws if the format is wrong or the date does not exist.
 */
export function assertValidDateIn(date: string, context: string): void {
  const match = DATE_PATTERN.exec(date);
  if (match === null) {
    throw new Error(`Invalid date ${JSON.stringify(date)} on ${context}: expected format YYYY-MM-DD`);
  }
  const [, yearText = "", monthText = "", dayText = ""] = match;
  const year = parseInt(yearText, 10);
  const month = parseInt(monthText, 10);
  const day = parseInt(dayText, 10);

  const probe = new Date(Date.UTC(year, month - 1, day));
  const isRealDate =
    probe.getUTCFullYear() === year && probe.getUTCMonth() === month - 1 && probe.getUTCDate() === day;
  if (!isRealDate) {
    throw new Error(`Invalid date ${JSON.stringify(date)} on ${context}: not a real calendar date`);
  }
}

/**
 * Asserts a voucher's date is a real YYYY-MM-DD calendar date.
 * @throws if the format is wrong or the date does not exist.
 */
export function assertValidDate(date: string, voucherId: string): void {
  assertValidDateIn(date, `voucher "${voucherId}"`);
}
