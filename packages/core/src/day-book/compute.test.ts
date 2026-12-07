import { describe, expect, test } from "vitest";
import { addLedger, emptyBook, postVoucher, type Book } from "../index.js";
import { createLedger, createVoucher, rupees } from "../index.js";
import { dayBook } from "../index.js";

function post(book: Book, id: string, date: string, amount: number, type: "Journal" | "Sales" = "Journal"): Book {
  return postVoucher(book, createVoucher({
    id, date, type, narration: `n-${id}`,
    entries: [
      { ledger: "Cash", side: "Dr", amount: rupees(amount) },
      { ledger: "Sales", side: "Cr", amount: rupees(amount) },
    ],
  }));
}

function emptyLedgers(): Book {
  return [
    createLedger({ name: "Cash", group: "Cash-in-hand" }),
    createLedger({ name: "Sales", group: "Sales Accounts" }),
  ].reduce(addLedger, emptyBook());
}

describe("dayBook", () => {
  test("is empty for an empty book", () => {
    expect(dayBook(emptyBook())).toEqual({ rows: [], total: 0, count: 0 });
  });

  test("orders by date then id, so two vouchers on one date sort by id", () => {
    let book = emptyLedgers();
    book = post(book, "V2", "2026-04-02", 5);
    book = post(book, "B", "2026-04-02", 7);
    book = post(book, "A", "2026-04-01", 11, "Sales");

    const result = dayBook(book);

    expect(result.rows.map((r) => r.id)).toEqual(["A", "B", "V2"]);
    expect(result.rows[0]).toEqual({ id: "A", date: "2026-04-01", type: "Sales", narration: "n-A", amount: rupees(11) });
    expect(result.total).toBe(rupees(23));
    expect(result.count).toBe(3);
  });

  test("includes vouchers exactly on from and to and excludes the day outside", () => {
    let book = emptyLedgers();
    book = post(book, "a", "2026-03-31", 1);
    book = post(book, "b", "2026-04-01", 10);
    book = post(book, "c", "2026-04-30", 100);
    book = post(book, "d", "2026-05-01", 1000);
    const result = dayBook(book, { from: "2026-04-01", to: "2026-04-30" });
    expect(result.rows.map((r) => r.id)).toEqual(["b", "c"]);
    expect(result.total).toBe(rupees(110));
  });

  test("rejects an invalid period", () => {
    expect(() => dayBook(emptyBook(), { from: "2026-05-01", to: "2026-04-01" })).toThrow("Invalid period");
  });
});
