/** The shape of a day book. */

import type { Money } from "../money/index.js";
import type { VoucherType } from "../voucher/index.js";

/** One voucher as a line of the day book. */
export interface DayBookRow {
  readonly id: string;
  readonly date: string;
  readonly type: VoucherType;
  readonly narration: string;
  readonly amount: Money;
}

/** The vouchers of a period in date order, with their total value and count. */
export interface DayBook {
  readonly rows: readonly DayBookRow[];
  readonly total: Money;
  readonly count: number;
}
