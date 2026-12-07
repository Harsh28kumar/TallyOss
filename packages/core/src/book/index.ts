/** Book: an in-memory, immutable aggregate of ledgers and posted vouchers. */

export type { Book } from "./types.js";
export { emptyBook } from "./create.js";
export { addLedger } from "./ledgers.js";
export { postVoucher } from "./vouchers.js";
export { balanceOf } from "./balance.js";
export { unknownLedgerError } from "./errors.js";
export { movementOf } from "./movement.js";
