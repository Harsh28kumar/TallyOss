/** Errors raised by book lookups. */

/**
 * Builds the error for a ledger name that is not in the book, so every
 * lookup reports it with one identical message.
 * @internal
 */
export function unknownLedgerError(ledgerName: string): Error {
  return new Error(`Unknown ledger "${ledgerName}": expected a ledger that was added to the book`);
}
