import { describe, expect, test } from "vitest";
import { addLedger, emptyBook, postVoucher, type Book } from "../index.js";
import { createLedger, createVoucher, rupees } from "../index.js";
import { profitAndLoss } from "../index.js";

function bookWithLedgers(openingRent?: number): Book {
  const ledgers = [
    createLedger({ name: "Cash", group: "Cash-in-hand" }),
    createLedger({ name: "Sales", group: "Sales Accounts" }),
    createLedger({ name: "Interest Received", group: "Indirect Incomes" }),
    createLedger({ name: "Rent", group: "Indirect Expenses", ...(openingRent === undefined ? {} : { openingBalance: rupees(openingRent), openingSide: "Dr" as const }) }),
    createLedger({ name: "Salaries", group: "Indirect Expenses" }),
    createLedger({ name: "Owner Capital", group: "Capital Account" }),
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

describe("profitAndLoss", () => {
  test("is empty and zero for an empty book", () => {
    expect(profitAndLoss(emptyBook())).toEqual({ income: [], expenses: [], totalIncome: 0, totalExpense: 0, netProfit: 0 });
  });

  test("presents income as positive credits, expenses as positive debits, and reports a profit", () => {
    // Arrange
    let book = bookWithLedgers();
    book = post(book, "S1", "2026-04-05", "Cash", "Sales", 20000);
    book = post(book, "E1", "2026-04-06", "Rent", "Cash", 5000);

    // Act
    const pl = profitAndLoss(book);

    // Assert
    expect(pl.income).toEqual([
      { ledger: "Interest Received", group: "Indirect Incomes", amount: 0 },
      { ledger: "Sales", group: "Sales Accounts", amount: rupees(20000) },
    ]);
    expect(pl.expenses.map((r) => r.ledger)).toEqual(["Rent", "Salaries"]);
    expect(pl.expenses[0]?.amount).toBe(rupees(5000));
    expect(pl.expenses[1]?.amount).toBe(0);
    expect(pl.totalIncome).toBe(rupees(20000));
    expect(pl.totalExpense).toBe(rupees(5000));
    expect(pl.netProfit).toBe(rupees(15000));
  });

  test("reports a loss as a negative net profit", () => {
    let book = bookWithLedgers();
    book = post(book, "E1", "2026-04-06", "Salaries", "Cash", 9000);
    book = post(book, "S1", "2026-04-07", "Cash", "Sales", 4000);
    expect(profitAndLoss(book).netProfit).toBe(rupees(-5000));
  });

  test("nets a credit note style debit against an income ledger", () => {
    let book = bookWithLedgers();
    book = post(book, "S1", "2026-04-05", "Cash", "Sales", 1000);
    book = post(book, "R1", "2026-04-06", "Sales", "Cash", 300);
    expect(profitAndLoss(book).income.find((r) => r.ledger === "Sales")?.amount).toBe(rupees(700));
  });

  test("ignores asset, liability and capital ledgers", () => {
    const pl = profitAndLoss(post(bookWithLedgers(), "J1", "2026-04-01", "Cash", "Owner Capital", 50000));
    expect([...pl.income, ...pl.expenses].map((r) => r.ledger)).not.toContain("Cash");
    expect([...pl.income, ...pl.expenses].map((r) => r.ledger)).not.toContain("Owner Capital");
    expect(pl.netProfit).toBe(0);
  });

  test("includes the opening balance when the period has no explicit from", () => {
    const book = post(bookWithLedgers(1000), "E1", "2026-04-06", "Rent", "Cash", 500);
    expect(profitAndLoss(book).expenses[0]?.amount).toBe(rupees(1500));
    expect(profitAndLoss(book, { to: "2026-12-31" }).expenses[0]?.amount).toBe(rupees(1500));
  });

  test("excludes the opening balance when the period has an explicit from", () => {
    const book = post(bookWithLedgers(1000), "E1", "2026-04-06", "Rent", "Cash", 500);
    expect(profitAndLoss(book, { from: "2026-04-01" }).expenses[0]?.amount).toBe(rupees(500));
  });

  test("includes vouchers exactly on from and to and excludes the day outside each", () => {
    let book = bookWithLedgers();
    book = post(book, "B", "2026-03-31", "Cash", "Sales", 1);
    book = post(book, "C", "2026-04-01", "Cash", "Sales", 10);
    book = post(book, "D", "2027-03-31", "Cash", "Sales", 100);
    book = post(book, "E", "2027-04-01", "Cash", "Sales", 1000);
    const pl = profitAndLoss(book, { from: "2026-04-01", to: "2027-03-31" });
    expect(pl.totalIncome).toBe(rupees(110));
  });

  test("rejects an invalid period", () => {
    expect(() => profitAndLoss(emptyBook(), { from: "2026-05-01", to: "2026-04-01" })).toThrow("Invalid period");
    expect(() => profitAndLoss(emptyBook(), { to: "nope" })).toThrow("period.to");
  });
});
