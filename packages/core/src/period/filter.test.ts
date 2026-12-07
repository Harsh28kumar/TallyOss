import { describe, expect, test } from "vitest";
import { isBefore, isOnOrBefore, isWithinPeriod } from "./filter.js";

describe("isWithinPeriod", () => {
  test("includes dates exactly on from and on to", () => {
    const period = { from: "2026-04-01", to: "2027-03-31" };
    expect(isWithinPeriod("2026-04-01", period)).toBe(true);
    expect(isWithinPeriod("2027-03-31", period)).toBe(true);
  });

  test("excludes a date one day outside either bound", () => {
    const period = { from: "2026-04-01", to: "2027-03-31" };
    expect(isWithinPeriod("2026-03-31", period)).toBe(false);
    expect(isWithinPeriod("2027-04-01", period)).toBe(false);
  });

  test("treats an omitted bound as unbounded", () => {
    expect(isWithinPeriod("1999-01-01", { to: "2026-01-01" })).toBe(true);
    expect(isWithinPeriod("2099-01-01", { from: "2026-01-01" })).toBe(true);
    expect(isWithinPeriod("2099-01-01", {})).toBe(true);
    expect(isWithinPeriod("2099-01-01")).toBe(true);
  });
});

describe("isOnOrBefore", () => {
  test("is inclusive of the bound and true when unbounded", () => {
    expect(isOnOrBefore("2026-04-01", "2026-04-01")).toBe(true);
    expect(isOnOrBefore("2026-04-02", "2026-04-01")).toBe(false);
    expect(isOnOrBefore("2026-04-02")).toBe(true);
  });
});

describe("isBefore", () => {
  test("is strict about the bound and true when unbounded", () => {
    expect(isBefore("2026-03-31", "2026-04-01")).toBe(true);
    expect(isBefore("2026-04-01", "2026-04-01")).toBe(false);
    expect(isBefore("2026-04-01")).toBe(true);
  });
});
