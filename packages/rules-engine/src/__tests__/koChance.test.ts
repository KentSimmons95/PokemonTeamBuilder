import { describe, expect, it } from "vitest";
import { calculateKOChances } from "../koChance.js";

// 16 equal integer rolls, matching getDamageRolls' output shape.
const EVEN_ROLLS = [50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65];

describe("calculateKOChances", () => {
  it("reports a guaranteed OHKO when every roll meets max HP", () => {
    const result = calculateKOChances(EVEN_ROLLS, 50);
    expect(result.guaranteedAt).toBe(1);
    expect(result.entries).toEqual([{ hits: 1, percent: 100 }]);
    expect(result.summary).toBe("Guaranteed OHKO");
  });

  it("reports a partial OHKO chance, then a guaranteed 2HKO", () => {
    // Max HP 60: rolls 60-65 (6 of 16) OHKO outright; any two hits always
    // sum past 60 since even the smallest two rolls (50+50) clear it.
    const result = calculateKOChances(EVEN_ROLLS, 60);
    expect(result.entries[0]).toEqual({ hits: 1, percent: 37.5 });
    expect(result.guaranteedAt).toBe(2);
    expect(result.summary).toBe("Guaranteed 2HKO");
  });

  it("stops early once a hit count is guaranteed, rather than computing past maxHits", () => {
    const result = calculateKOChances(EVEN_ROLLS, 60, 4);
    expect(result.entries).toHaveLength(2);
  });

  it("reports a percentage at the final computed hit count when never guaranteed", () => {
    // Max HP so high that even 4 max rolls (4*65=260) never reaches it.
    const result = calculateKOChances(EVEN_ROLLS, 1000, 4);
    expect(result.guaranteedAt).toBeNull();
    expect(result.entries).toHaveLength(4);
    expect(result.entries[3].percent).toBe(0);
    expect(result.summary).toBe("No KO within 4 hits");
  });

  it("handles an all-zero roll distribution (immunity) as never KO-ing", () => {
    const result = calculateKOChances(new Array(16).fill(0), 50, 2);
    expect(result.guaranteedAt).toBeNull();
    expect(result.entries.every((entry) => entry.percent === 0)).toBe(true);
  });

  it("computes a non-trivial percentage chance to 2HKO", () => {
    // Max HP 115: only roll pairs with at least one roll >=65 combined with
    // one >=50 clear it in some cases, but not all - exercises a genuine
    // fractional percent rather than 0/100.
    const result = calculateKOChances(EVEN_ROLLS, 115, 2);
    expect(result.entries[1].percent).toBeGreaterThan(0);
    expect(result.entries[1].percent).toBeLessThan(100);
    expect(result.summary).toContain("% chance to 2HKO");
  });
});
