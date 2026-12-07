import { describe, expect, test } from "vitest";
import { addLedger, emptyBook, postVoucher, type Book } from "../index.js";
import { createLedger, createVoucher, rupees } from "../index.js";
import { balanceSheet } from "../index.js";

function bookWithLedgers(): Book {
  const ledgers = [
    createLedger({ name: "Cash", group: "Cash-in-hand" }),
    createLedger({ name: "Bank", group: "Bank Accounts" }),
    createLedger({ name: "Owner Capital", group: "Capital Account" }),
    createLedger({ name: "Sales", group: "Sales Accounts" }),
    createLedger({ name: "Rent", group: "Indirect Expenses" }),
  ];
  return ledgers.reduce(addLedger, emptyBook());
}

function post(book: Book, id: string, date: string, dr: string, cr: string, amount: number): Book {
  return postVoucher(book, createVoucher({
    id, date, type: "Journal",
    entries: [
      { ledger: dr, side: "Dr", amount: rupees(amount) },
      { ledger: cr, side: "Cr", amount: rupees(amount) },
    ],
  }));
}

describe("balanceSheet", () => {
  test("is balanced and empty for an empty book", () => {
    expect(balanceSheet(emptyBook())).toEqual({
      assets: [],
      liabilities: [{ ledger: "Profit & Loss A/c", group: "Primary", amount: 0 }],
      totalAssets: 0,
      totalLiabilities: 0,
      balanced: true,
    });
  });

  test("ties when the business made a profit", () => {
    // Arrange
    let book = bookWithLedgers();
    book = post(book, "J1", "2026-04-01", "Cash", "Owner Capital", 50000);
    book = post(book, "S1", "2026-04-05", "Bank", "Sales", 20000);
    book = post(book, "E1", "2026-04-06", "Rent", "Cash", 5000);

    // Act
    const sheet = balanceSheet(book);

    // Assert
    expect(sheet.balanced).toBe(true);
    expect(sheet.assets.map((r) => [r.ledger, r.amount])).toEqual([["Bank", rupees(20000)], ["Cash", rupees(45000)]]);
    expect(sheet.liabilities.map((r) => [r.ledger, r.amount])).toEqual([
      ["Owner Capital", rupees(50000)],
      ["Profit & Loss A/c", rupees(15000)],
    ]);
    expect(sheet.totalAssets).toBe(rupees(65000));
    expect(sheet.totalLiabilities).toBe(rupees(65000));
  });

  test("ties when the business made a loss, with a negative Profit & Loss row", () => {
    let book = bookWithLedgers();
    book = post(book, "J1", "2026-04-01", "Cash", "Owner Capital", 10000);
    book = post(book, "E1", "2026-04-06", "Rent", "Cash", 3000);
    const sheet = balanceSheet(book);
    expect(sheet.balanced).toBe(true);
    expect(sheet.liabilities.at(-1)).toEqual({ ledger: "Profit & Loss A/c", group: "Primary", amount: rupees(-3000) });
    expect(sheet.totalLiabilities).toBe(rupees(7000));
  });

  test("shows an asset with a credit balance as negative rather than flipping it", () => {
    let book = bookWithLedgers();
    book = post(book, "J1", "2026-04-01", "Rent", "Bank", 400);
    const sheet = balanceSheet(book);
    expect(sheet.assets.find((r) => r.ledger === "Bank")?.amount).toBe(rupees(-400));
    expect(sheet.balanced).toBe(true);
  });

  test("honours asAt: vouchers dated exactly on it count, later ones do not", () => {
    let book = bookWithLedgers();
    book = post(book, "J1", "2026-04-01", "Cash", "Owner Capital", 100);
    book = post(book, "J2", "2026-04-02", "Cash", "Owner Capital", 1000);
    book = post(book, "S1", "2026-04-02", "Cash", "Sales", 7);
    book = post(book, "S2", "2026-04-03", "Cash", "Sales", 70);
    const sheet = balanceSheet(book, "2026-04-02");
    expect(sheet.assets.find((r) => r.ledger === "Cash")?.amount).toBe(rupees(1107));
    expect(sheet.liabilities.at(-1)?.amount).toBe(rupees(7));
    expect(sheet.balanced).toBe(true);
  });

  test("reports balanced false when opening balances do not tie", () => {
    const book = addLedger(emptyBook(), createLedger({ name: "Cash", group: "Cash-in-hand", openingBalance: rupees(1), openingSide: "Dr" }));
    expect(balanceSheet(book).balanced).toBe(false);
  });

  test("rejects an invalid asAt", () => {
    expect(() => balanceSheet(emptyBook(), "2026-13-01")).toThrow('Invalid date "2026-13-01" on asAt: not a real calendar date');
  });
});
