import { TYPE_CHART } from "@pokemon-champions/data";
import type { Move, StatAlignment, StatAllocation } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { calculateDamage } from "../damageCalculator.js";
import { deduceStatPoints, type PreStatCombatant } from "../evDeduction.js";
import { calculateStats } from "../stats.js";

const PROVENANCE = {
  sourceUrl: "https://example.com",
  retrievedAt: "2026-12-19",
  effectiveVersion: "Regulation M-D",
  verified: true,
};

const NEUTRAL_ALIGNMENT: StatAlignment = { id: "neutral", name: "Neutral", increasedStat: null, decreasedStat: null };
const BASE_STATS = { hp: 100, attack: 100, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 };

const ZERO_ALLOCATION: StatAllocation = { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 };

const PHYSICAL_MOVE: Move = {
  id: "test-tackle",
  name: "Test Tackle",
  type: "normal",
  category: "physical",
  power: 80,
  accuracy: 100,
  pp: 16,
  effectText: "No additional effect beyond dealing damage.",
  makesContact: true,
  provenance: PROVENANCE,
};

function preStatCombatant(overrides: Partial<PreStatCombatant> = {}): PreStatCombatant {
  return {
    types: ["water"],
    baseStats: BASE_STATS,
    statAllocation: ZERO_ALLOCATION,
    statAlignment: NEUTRAL_ALIGNMENT,
    ...overrides,
  };
}

describe("deduceStatPoints", () => {
  it("includes the real Stat Point value used to produce the observed damage (attacker side)", () => {
    const attacker = preStatCombatant();
    const defender = preStatCombatant();

    // Build the "ground truth" combatant at 20 Attack Stat Points directly,
    // the same way the production code would, to get a real observed range.
    const trueAttackerStats = calculateStats(BASE_STATS, { ...ZERO_ALLOCATION, attack: 20 }, NEUTRAL_ALIGNMENT);
    const defenderStats = calculateStats(BASE_STATS, ZERO_ALLOCATION, NEUTRAL_ALIGNMENT);
    const observed = calculateDamage(
      PHYSICAL_MOVE,
      { types: ["water"], stats: trueAttackerStats },
      { types: ["water"], stats: defenderStats },
      TYPE_CHART,
    );
    expect(observed).not.toBeNull();

    const result = deduceStatPoints(
      PHYSICAL_MOVE,
      attacker,
      defender,
      "attacker",
      TYPE_CHART,
      { minPercent: observed!.minPercent, maxPercent: observed!.maxPercent },
    );

    expect(result.solvedStatKey).toBe("attack");
    expect(result.matchingRange).not.toBeNull();
    expect(result.matchingRange!.min).toBeLessThanOrEqual(20);
    expect(result.matchingRange!.max).toBeGreaterThanOrEqual(20);
  });

  it("is non-increasing in Stat Points on the defender side (more Defense -> less or equal damage)", () => {
    const attacker = preStatCombatant();
    const lowDefense = preStatCombatant();
    const highDefenseStats = calculateStats(BASE_STATS, { ...ZERO_ALLOCATION, defense: 32 }, NEUTRAL_ALIGNMENT);
    const lowDefenseStats = calculateStats(BASE_STATS, ZERO_ALLOCATION, NEUTRAL_ALIGNMENT);
    const attackerStats = calculateStats(BASE_STATS, ZERO_ALLOCATION, NEUTRAL_ALIGNMENT);

    const highDefDamage = calculateDamage(PHYSICAL_MOVE, { types: ["water"], stats: attackerStats }, { types: ["water"], stats: highDefenseStats }, TYPE_CHART)!;
    const lowDefDamage = calculateDamage(PHYSICAL_MOVE, { types: ["water"], stats: attackerStats }, { types: ["water"], stats: lowDefenseStats }, TYPE_CHART)!;

    expect(highDefDamage.maxDamage).toBeLessThanOrEqual(lowDefDamage.maxDamage);

    // Observing the *low*-defense damage range should point back at low
    // (near-0) defender Stat Points, not high ones.
    const result = deduceStatPoints(
      PHYSICAL_MOVE,
      attacker,
      lowDefense,
      "defender",
      TYPE_CHART,
      { minPercent: lowDefDamage.minPercent, maxPercent: lowDefDamage.maxPercent },
    );
    expect(result.solvedStatKey).toBe("defense");
    expect(result.matchingRange).not.toBeNull();
    expect(result.matchingRange!.min).toBe(0);
  });

  it("returns a null matchingRange when no Stat Point value could produce the observed result", () => {
    const attacker = preStatCombatant();
    const defender = preStatCombatant();

    // An 80-power neutral-matchup hit can never deal 100% of a 100-base-HP
    // target's health at these stats - no Attack investment makes that true.
    const result = deduceStatPoints(
      PHYSICAL_MOVE,
      attacker,
      defender,
      "attacker",
      TYPE_CHART,
      { minPercent: 100, maxPercent: 100 },
    );

    expect(result.matchingRange).toBeNull();
    expect(result.matchingCandidates).toEqual([]);
  });

  it("flags candidates that would exceed the 66-point Stat Point cap given the rest of that side's allocation", () => {
    // Attacker already has 60 points spent elsewhere; only Attack 0-6 keeps
    // the 6-stat total at or under 66.
    const attacker = preStatCombatant({ statAllocation: { hp: 32, attack: 0, defense: 0, specialAttack: 0, specialDefense: 28, speed: 0 } });
    const defender = preStatCombatant();

    const result = deduceStatPoints(
      PHYSICAL_MOVE,
      attacker,
      defender,
      "attacker",
      TYPE_CHART,
      // Wide enough to match every Attack value 0-32, so the cap flag is the
      // only thing distinguishing candidates here.
      { minPercent: 0, maxPercent: 100 },
    );

    expect(result.matchingCandidates).toHaveLength(33);
    for (const candidate of result.matchingCandidates) {
      expect(candidate.exceedsStatPointCap).toBe(candidate.statPoints > 6);
    }
  });
});
