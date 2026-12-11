import { describe, expect, it } from "vitest";
import type { BattleRecord } from "@pokemon-champions/schemas";
import { summarizeBattleRecords } from "../battleStats.js";

function record(result: BattleRecord["result"], createdAt: string): BattleRecord {
  return { id: createdAt, teamId: "t1", versionId: null, result, createdAt };
}

describe("summarizeBattleRecords", () => {
  it("returns all-zero, no streak for an empty list", () => {
    expect(summarizeBattleRecords([])).toEqual({
      total: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      winRate: 0,
      currentStreak: null,
    });
  });

  it("matches the spec's own worked example (18W/10L -> 64.3%)", () => {
    const records = [
      ...Array.from({ length: 18 }, (_, i) => record("win", `2026-12-01T00:00:${String(i).padStart(2, "0")}Z`)),
      ...Array.from({ length: 10 }, (_, i) => record("loss", `2026-12-01T00:01:${String(i).padStart(2, "0")}Z`)),
    ];
    const summary = summarizeBattleRecords(records);
    expect(summary.total).toBe(28);
    expect(summary.wins).toBe(18);
    expect(summary.losses).toBe(10);
    expect(summary.winRate).toBeCloseTo(0.643, 3);
  });

  it("excludes draws from winRate's denominator", () => {
    const records = [
      record("win", "2026-12-01T00:00:00Z"),
      record("loss", "2026-12-01T00:01:00Z"),
      record("draw", "2026-12-01T00:02:00Z"),
    ];
    expect(summarizeBattleRecords(records).winRate).toBe(0.5);
  });

  it("finds a current win streak at the most recent end regardless of input order", () => {
    const records = [
      record("win", "2026-12-01T00:02:00Z"),
      record("loss", "2026-12-01T00:00:00Z"),
      record("win", "2026-12-01T00:01:00Z"),
    ];
    expect(summarizeBattleRecords(records).currentStreak).toEqual({ result: "win", count: 2 });
  });

  it("resets the streak count at the first differing result moving backward", () => {
    const records = [
      record("loss", "2026-12-01T00:00:00Z"),
      record("win", "2026-12-01T00:01:00Z"),
      record("win", "2026-12-01T00:02:00Z"),
      record("win", "2026-12-01T00:03:00Z"),
    ];
    expect(summarizeBattleRecords(records).currentStreak).toEqual({ result: "win", count: 3 });
  });
});
