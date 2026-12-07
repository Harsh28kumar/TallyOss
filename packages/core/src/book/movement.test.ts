import { describe, expect, test } from "vitest";
import { addLedger, emptyBook, movementOf, postVoucher, unknownLedgerError } from "./index.js";
import { createLedger, createVoucher, rupees } from "../index.js";

describe("movementOf", () => {
  test("nets debits against credits over only the dates accepted, excluding the opening balance", () => {
    // Arrange
    let book = [
      createLedger({ name: "Cash", group: "Cash-in-hand", openingBalance: rupees(500), openingSide: "Dr" }),
      createLedger({ name: "Sales", group: "Sales Accounts" }),
    ].reduce(addLedger, emptyBook());
    const post = (id: string, date: string, side: "Dr" | "Cr", amount: number) => {
      const other = side === "Dr" ? "Cr" : "Dr";
      book = postVoucher(book, createVoucher({ id, date, type: "Journal", entries: [
        { ledger: "Cash", side, amount: rupees(amount) },
        { ledger: "Sales", side: other, amount: rupees(amount) },
      ] }));
    };
    post("A", "2026-04-01", "Dr", 100);
    post("B", "2026-04-02", "Cr", 30);

    // Act / Assert
    expect(movementOf(book, "Cash", () => true)).toBe(rupees(70));
    expect(movementOf(book, "Cash", (d) => d === "2026-04-02")).toBe(rupees(-30));
    expect(movementOf(book, "Nobody", () => true)).toBe(0);
  });
});

describe("unknownLedgerError", () => {
  test("names the ledger in the shared message", () => {
    expect(unknownLedgerError("X").message).toBe('Unknown ledger "X": expected a ledger that was added to the book');
  });
});
