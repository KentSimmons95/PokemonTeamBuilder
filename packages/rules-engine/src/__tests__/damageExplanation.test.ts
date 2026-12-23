import { TYPE_CHART } from "@pokemon-champions/data";
import type { Ability, Move } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { getDamageExplanation } from "../damageExplanation.js";
import type { DamageCombatant } from "../damageCalculator.js";

const PROVENANCE = {
  sourceUrl: "https://example.com",
  retrievedAt: "2026-12-23",
  effectiveVersion: "Regulation M-D",
  verified: true,
};

const ability = (id: string, name: string, effects: Ability["effects"] = []): Ability => ({
  id,
  name,
  description: "Test description.",
  effects,
  provenance: PROVENANCE,
});

const STATS = { hp: 200, attack: 150, defense: 50, specialAttack: 150, specialDefense: 50, speed: 100 };

const PHYSICAL_MOVE: Move = {
  id: "test-tackle",
  name: "Test Tackle",
  type: "normal",
  category: "physical",
  power: 80,
  accuracy: 100,
  pp: 20,
  effectText: "No additional effect beyond dealing damage.",
  makesContact: true,
  provenance: PROVENANCE,
};

const STATUS_MOVE: Move = { ...PHYSICAL_MOVE, category: "status", power: null };

const PLAIN_ATTACKER: DamageCombatant = { types: ["normal"], stats: STATS };
const PLAIN_DEFENDER: DamageCombatant = { types: ["normal"], stats: STATS };

describe("getDamageExplanation", () => {
  it("returns null for status moves, matching calculateDamage", () => {
    expect(getDamageExplanation(STATUS_MOVE, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART)).toBeNull();
  });

  it("reports a critical hit in the breakdown", () => {
    const explanation = getDamageExplanation(PHYSICAL_MOVE, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART, { isCriticalHit: true });
    expect(explanation!.blockedReason).toBeNull();
    expect(explanation!.breakdown.some((line) => line.includes("Critical hit"))).toBe(true);
  });

  it("names the ability-caused immunity", () => {
    const waterAbsorbDefender: DamageCombatant = {
      ...PLAIN_DEFENDER,
      ability: ability("water-absorb", "Water Absorb", [{ kind: "type-immunity", type: "water" }]),
    };
    const waterMove: Move = { ...PHYSICAL_MOVE, type: "water" };
    const explanation = getDamageExplanation(waterMove, PLAIN_ATTACKER, waterAbsorbDefender, TYPE_CHART);
    expect(explanation!.blockedReason).toContain("Water Absorb");
  });

  it("names a chart-based immunity distinctly from an ability-based one", () => {
    const ghostDefender: DamageCombatant = { ...PLAIN_DEFENDER, types: ["ghost"] };
    const explanation = getDamageExplanation(PHYSICAL_MOVE, PLAIN_ATTACKER, ghostDefender, TYPE_CHART);
    expect(explanation!.blockedReason).toContain("no effect");
    expect(explanation!.blockedReason).not.toContain("Water Absorb");
  });

  it("names a Substitute block distinctly from a type immunity", () => {
    const substituteDefender: DamageCombatant = { ...PLAIN_DEFENDER, hasSubstitute: true };
    const explanation = getDamageExplanation(PHYSICAL_MOVE, PLAIN_ATTACKER, substituteDefender, TYPE_CHART);
    expect(explanation!.blockedReason).toContain("Substitute");
  });

  it("surfaces the Spicy Spray advisory note without a blockedReason on a normal hit", () => {
    const spicyDefender: DamageCombatant = { ...PLAIN_DEFENDER, ability: ability("spicy-spray", "Spicy Spray") };
    const explanation = getDamageExplanation(PHYSICAL_MOVE, PLAIN_ATTACKER, spicyDefender, TYPE_CHART);
    expect(explanation!.blockedReason).toBeNull();
    expect(explanation!.advisoryNotes.map((n) => n.abilityId)).toContain("spicy-spray");
  });

  it("surfaces an unsupported-ability warning for Skill Link, naming the gap", () => {
    const skillLinkAttacker: DamageCombatant = { ...PLAIN_ATTACKER, ability: ability("skill-link", "Skill Link") };
    const explanation = getDamageExplanation(PHYSICAL_MOVE, skillLinkAttacker, PLAIN_DEFENDER, TYPE_CHART);
    expect(explanation!.unsupportedWarnings.length).toBe(1);
    expect(explanation!.unsupportedWarnings[0]).toContain("Skill Link");
  });

  it("has no unsupported warning or advisory note for a plain native ability", () => {
    const toughClawsAttacker: DamageCombatant = { ...PLAIN_ATTACKER, ability: ability("tough-claws", "Tough Claws") };
    const explanation = getDamageExplanation(PHYSICAL_MOVE, toughClawsAttacker, PLAIN_DEFENDER, TYPE_CHART);
    expect(explanation!.unsupportedWarnings).toEqual([]);
    expect(explanation!.advisoryNotes).toEqual([]);
  });
});
