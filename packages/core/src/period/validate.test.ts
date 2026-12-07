import { describe, expect, test } from "vitest";
import { assertValidPeriod } from "./validate.js";

describe("assertValidPeriod", () => {
  test("accepts an undefined, empty, half-open, single-day and full period", () => {
    expect(() => assertValidPeriod()).not.toThrow();
    expect(() => assertValidPeriod({})).not.toThrow();
    expect(() => assertValidPeriod({ from: "2026-04-01" })).not.toThrow();
    expect(() => assertValidPeriod({ to: "2027-03-31" })).not.toThrow();
    expect(() => assertValidPeriod({ from: "2026-04-01", to: "2026-04-01" })).not.toThrow();
    expect(() => assertValidPeriod({ from: "2026-04-01", to: "2027-03-31" })).not.toThrow();
  });

  test("rejects from after to", () => {
    expect(() => assertValidPeriod({ from: "2026-05-01", to: "2026-04-01" })).toThrow(
      'Invalid period: from "2026-05-01" is after to "2026-04-01"',
    );
  });

  test("rejects a malformed or non-existent bound, naming which bound", () => {
    expect(() => assertValidPeriod({ from: "01-04-2026" })).toThrow(
      'Invalid date "01-04-2026" on period.from: expected format YYYY-MM-DD',
    );
    expect(() => assertValidPeriod({ to: "2026-02-30" })).toThrow(
      'Invalid date "2026-02-30" on period.to: not a real calendar date',
    );
  });
});
