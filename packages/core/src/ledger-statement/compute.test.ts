import { describe, expect, test } from "vitest";
import { addLedger, balanceOf, emptyBook, postVoucher, type Book } from "../index.js";
import { createLedger, createVoucher, rupees } from "../index.js";
import { ledgerStatement } from "../index.js";

function bookWithLedgers(): Book {
  return [
    createLedger({ name: "Cash", group: "Cash-in-hand", openingBalance: rupees(1000), openingSide: "Dr" }),
    createLedger({ name: "Sales", group: "Sales Accounts" }),
    createLedger({ name: "Owner Capital", group: "Capital Account", openingBalance: rupees(1000), openingSide: "Cr" }),
  ].reduce(addLedger, emptyBook());
}

function post(book: Book, id: string, date: string, side: "Dr" | "Cr", amount: number): Book {
  return postVoucher(book, createVoucher({
    id, date, type: "Journal", narration: `n-${id}`,
    entries: [
      { ledger: "Cash", side, amount: rupees(amount) },
      { ledger: "Sales", side: side === "Dr" ? "Cr" : "Dr", amount: rupees(amount) },
    ],
  }));
}

function sampleBook(): Book {
  let book = bookWithLedgers();
  book = post(book, "V1", "2026-03-31", "Dr", 200);
  book = post(book, "V3", "2026-04-10", "Cr", 150);
  book = post(book, "V2", "2026-04-10", "Dr", 50);
  book = post(book, "V4", "2026-05-01", "Dr", 25);
  return book;
}

describe("ledgerStatement", () => {
  test("lists every entry with a running signed balance, ordered by date then voucher id", () => {
    const st = ledgerStatement(sampleBook(), "Cash");

    expect(st.ledger).toBe("Cash");
    expect(st.group).toBe("Cash-in-hand");
    expect(st.openingBalance).toBe(rupees(1000));
    expect(st.rows.map((r) => [r.voucherId, r.debit, r.credit, r.balance])).toEqual([
      ["V1", rupees(200), 0, rupees(1200)],
      ["V2", rupees(50), 0, rupees(1250)],
      ["V3", 0, rupees(150), rupees(1100)],
      ["V4", rupees(25), 0, rupees(1125)],
    ]);
    expect(st.rows[0]).toMatchObject({ date: "2026-03-31", type: "Journal", narration: "n-V1" });
    expect(st.totalDebit).toBe(rupees(275));
    expect(st.totalCredit).toBe(rupees(150));
    expect(st.closingBalance).toBe(rupees(1125));
  });

  test("closing balance agrees with balanceOf for an unbounded period", () => {
    const book = sampleBook();
    for (const name of ["Cash", "Sales", "Owner Capital"]) {
      expect(ledgerStatement(book, name).closingBalance).toBe(balanceOf(book, name));
    }
  });

  test("carries earlier vouchers into the opening balance when from is given", () => {
    const st = ledgerStatement(sampleBook(), "Cash", { from: "2026-04-01", to: "2026-04-10" });
    expect(st.openingBalance).toBe(rupees(1200));
    expect(st.rows.map((r) => r.voucherId)).toEqual(["V2", "V3"]);
    expect(st.closingBalance).toBe(rupees(1100));
  });

  test("includes a voucher exactly on from and on to, and excludes one a day outside", () => {
    const st = ledgerStatement(sampleBook(), "Cash", { from: "2026-03-31", to: "2026-04-10" });
    expect(st.openingBalance).toBe(rupees(1000));
    expect(st.rows.map((r) => r.voucherId)).toEqual(["V1", "V2", "V3"]);
    const narrow = ledgerStatement(sampleBook(), "Cash", { from: "2026-04-01", to: "2026-04-09" });
    expect(narrow.rows).toEqual([]);
  });

  test("with no rows, closing equals opening", () => {
    const st = ledgerStatement(bookWithLedgers(), "Cash");
    expect(st).toMatchObject({ rows: [], totalDebit: 0, totalCredit: 0, openingBalance: rupees(1000), closingBalance: rupees(1000) });
  });

  test("shows a credit balance as negative", () => {
    const st = ledgerStatement(sampleBook(), "Owner Capital");
    expect(st.openingBalance).toBe(rupees(-1000));
    expect(st.closingBalance).toBe(rupees(-1000));
  });

  test("keeps entry order within one voucher that names the ledger twice", () => {
    const book = postVoucher(bookWithLedgers(), createVoucher({
      id: "M", date: "2026-04-01", type: "Journal",
      entries: [
        { ledger: "Cash", side: "Dr", amount: rupees(10) },
        { ledger: "Cash", side: "Cr", amount: rupees(4) },
        { ledger: "Sales", side: "Cr", amount: rupees(6) },
      ],
    }));
    const st = ledgerStatement(book, "Cash");
    expect(st.rows.map((r) => r.balance)).toEqual([rupees(1010), rupees(1006)]);
  });

  test("throws for an unknown ledger with the same message as balanceOf", () => {
    expect(() => ledgerStatement(emptyBook(), "Ghost")).toThrow('Unknown ledger "Ghost": expected a ledger that was added to the book');
  });

  test("rejects an invalid period", () => {
    expect(() => ledgerStatement(bookWithLedgers(), "Cash", { from: "2026-05-01", to: "2026-04-01" })).toThrow("Invalid period");
  });
});
