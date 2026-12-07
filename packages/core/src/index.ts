/**
 * Public API of @tallyoss/core.
 *
 * Each domain concept is a directory with its own barrel; this file only
 * re-exports them, so nothing here needs to change when a module is split
 * further internally.
 */

export type { Side } from "./side.js";
export { flipSide, isDebitSide, isSide } from "./side.js";

export type { Money } from "./money/index.js";
export {
  FRACTION_DIGITS,
  PAISE_PER_RUPEE,
  ZERO,
  abs,
  add,
  compare,
  formatAmount,
  isNegative,
  isZero,
  multiplyRate,
  negate,
  paise,
  parseAmount,
  rupees,
  subtract,
  sum,
} from "./money/index.js";

export type { AccountGroup, AccountNature } from "./groups/index.js";
export {
  PREDEFINED_GROUPS,
  PRIMARY_GROUPS,
  SUB_GROUPS,
  ancestorsOf,
  findGroup,
  isDebitNature,
  natureOf,
} from "./groups/index.js";

export type { Ledger, LedgerInput } from "./ledger/index.js";
export { createLedger, signedOpeningBalance } from "./ledger/index.js";

export type { ReverseOptions, Voucher, VoucherEntry, VoucherInput, VoucherType } from "./voucher/index.js";
export { MIN_ENTRIES, VOUCHER_TYPES, createVoucher, reverse, totalCredits, totalDebits } from "./voucher/index.js";

export type { Book } from "./book/index.js";
export { addLedger, balanceOf, emptyBook, postVoucher } from "./book/index.js";

export type { TrialBalance, TrialBalanceRow } from "./trial-balance/index.js";
export { trialBalance } from "./trial-balance/index.js";

export type { Period } from "./period/index.js";
export { assertValidPeriod, isBefore, isOnOrBefore, isWithinPeriod } from "./period/index.js";

export type { ProfitAndLoss, ProfitAndLossRow } from "./profit-and-loss/index.js";
export { profitAndLoss } from "./profit-and-loss/index.js";

export type { BalanceSheet, BalanceSheetRow } from "./balance-sheet/index.js";
export { balanceSheet } from "./balance-sheet/index.js";

export type { DayBook, DayBookRow } from "./day-book/index.js";
export { dayBook } from "./day-book/index.js";

export type { LedgerStatement, LedgerStatementRow } from "./ledger-statement/index.js";
export { ledgerStatement } from "./ledger-statement/index.js";
