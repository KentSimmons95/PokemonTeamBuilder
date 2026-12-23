import { TYPE_CHART } from "@pokemon-champions/data";
import type { Ability, Move } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { calculateDamage, getDamageRolls, type DamageCombatant } from "../damageCalculator.js";
import { getAdvisoryNotes } from "../customAbilityExtensions.js";

const PROVENANCE = {
  sourceUrl: "https://example.com",
  retrievedAt: "2026-12-23",
  effectiveVersion: "Regulation M-D",
  verified: true,
};

const ability = (id: string, name: string): Ability => ({
  id,
  name,
  description: "Test description.",
  effects: [],
  provenance: PROVENANCE,
});

const STURDY = ability("sturdy", "Sturdy");
const DISGUISE = ability("disguise", "Disguise");
const STALWART = ability("stalwart", "Stalwart");
const MOLD_BREAKER = ability("mold-breaker", "Mold Breaker");
const SPICY_SPRAY = ability("spicy-spray", "Spicy Spray");
const EELEVATE = ability("eelevate", "Eelevate");
const COMMANDER = ability("commander", "Commander");

const STATS = { hp: 200, attack: 150, defense: 50, specialAttack: 150, specialDefense: 50, speed: 100 };

const LETHAL_MOVE: Move = {
  id: "test-tackle",
  name: "Test Tackle",
  type: "normal",
  category: "physical",
  power: 150,
  accuracy: 100,
  pp: 20,
  effectText: "No additional effect beyond dealing damage.",
  makesContact: true,
  provenance: PROVENANCE,
};

const ATTACKER: DamageCombatant = { types: ["normal"], stats: STATS };
const MOLD_BREAKER_ATTACKER: DamageCombatant = { types: ["normal"], ability: MOLD_BREAKER, stats: STATS };

describe("Sturdy (custom survival override)", () => {
  const sturdyDefender: DamageCombatant = { types: ["normal"], ability: STURDY, stats: STATS };

  it("survives a lethal hit at full HP with exactly 1 HP left", () => {
    const rolls = getDamageRolls(LETHAL_MOVE, ATTACKER, sturdyDefender, TYPE_CHART)!;
    // The move's raw damage would exceed 200 HP - Sturdy must clamp every
    // roll to leave exactly 1 HP, never 0.
    expect(rolls.every((r) => r === STATS.hp - 1)).toBe(true);
  });

  it("does not protect a second hit of a multi-hit sequence (already below full HP)", () => {
    const rolls = getDamageRolls(LETHAL_MOVE, ATTACKER, sturdyDefender, TYPE_CHART, { hitNumber: 2 })!;
    expect(rolls.every((r) => r === STATS.hp - 1)).toBe(false);
    expect(rolls[0]).toBeGreaterThan(STATS.hp - 1);
  });

  it("does not protect from a hit if the defender isn't actually at full HP", () => {
    const damagedDefender: DamageCombatant = { ...sturdyDefender, currentHp: STATS.hp - 10 };
    const rolls = getDamageRolls(LETHAL_MOVE, ATTACKER, damagedDefender, TYPE_CHART)!;
    expect(rolls.every((r) => r === STATS.hp - 11)).toBe(false);
  });

  it("does not survive a non-lethal hit unmodified (clamp only applies when it would otherwise KO)", () => {
    const weakMove: Move = { ...LETHAL_MOVE, power: 5 };
    const withSturdy = getDamageRolls(weakMove, ATTACKER, sturdyDefender, TYPE_CHART)!;
    const withoutSturdy = getDamageRolls(weakMove, ATTACKER, { ...sturdyDefender, ability: undefined }, TYPE_CHART)!;
    expect(withSturdy).toEqual(withoutSturdy);
  });

  it("Mold Breaker ignores Sturdy, same as the vendored engine's own ignore-list", () => {
    const rolls = getDamageRolls(LETHAL_MOVE, MOLD_BREAKER_ATTACKER, sturdyDefender, TYPE_CHART)!;
    expect(rolls.every((r) => r === STATS.hp - 1)).toBe(false);
    expect(rolls[0]).toBeGreaterThan(STATS.hp - 1);
  });
});

describe("Disguise (custom survival override)", () => {
  const disguiseDefender: DamageCombatant = { types: ["normal"], ability: DISGUISE, stats: STATS };

  it("blocks the hit's damage entirely while intact", () => {
    const result = calculateDamage(LETHAL_MOVE, ATTACKER, disguiseDefender, TYPE_CHART);
    expect(result).toMatchObject({ minDamage: 0, maxDamage: 0 });
  });

  it("no longer protects once the disguise has been used", () => {
    const busted: DamageCombatant = { ...disguiseDefender, disguiseIntact: false };
    const result = calculateDamage(LETHAL_MOVE, ATTACKER, busted, TYPE_CHART);
    expect(result!.minDamage).toBeGreaterThan(0);
  });

  it("Mold Breaker ignores Disguise", () => {
    const result = calculateDamage(LETHAL_MOVE, MOLD_BREAKER_ATTACKER, disguiseDefender, TYPE_CHART);
    expect(result!.minDamage).toBeGreaterThan(0);
  });
});

describe("Stalwart substitute-bypass (custom pre-step)", () => {
  const substituteDefender: DamageCombatant = { types: ["normal"], stats: STATS, hasSubstitute: true };
  const stalwartAttacker: DamageCombatant = { types: ["normal"], ability: STALWART, stats: STATS };

  it("blocks a hit against a Substitute from a non-bypassing attacker", () => {
    const result = calculateDamage(LETHAL_MOVE, ATTACKER, substituteDefender, TYPE_CHART);
    expect(result).toMatchObject({ minDamage: 0, maxDamage: 0 });
  });

  it("Stalwart ignores the Substitute and hits the real Pokemon normally", () => {
    const result = calculateDamage(LETHAL_MOVE, stalwartAttacker, substituteDefender, TYPE_CHART);
    expect(result!.minDamage).toBeGreaterThan(0);
  });

  it("has no effect when the defender has no Substitute up", () => {
    const noSubstitute: DamageCombatant = { types: ["normal"], stats: STATS };
    const result = calculateDamage(LETHAL_MOVE, ATTACKER, noSubstitute, TYPE_CHART);
    expect(result!.minDamage).toBeGreaterThan(0);
  });
});

describe("Advisory-only notes (no damage-number effect)", () => {
  it("Spicy Spray surfaces an advisory note without changing the damage number", () => {
    const spicyDefender: DamageCombatant = { types: ["normal"], ability: SPICY_SPRAY, stats: STATS };
    const withAbility = calculateDamage(LETHAL_MOVE, ATTACKER, spicyDefender, TYPE_CHART);
    const without = calculateDamage(LETHAL_MOVE, ATTACKER, { types: ["normal"], stats: STATS }, TYPE_CHART);
    expect(withAbility).toEqual(without);
    expect(getAdvisoryNotes(ATTACKER, spicyDefender).map((n) => n.abilityId)).toContain("spicy-spray");
  });

  it("Eelevate surfaces an advisory note for its KO-triggered boost", () => {
    const eelevateDefender: DamageCombatant = { types: ["normal"], ability: EELEVATE, stats: STATS };
    expect(getAdvisoryNotes(ATTACKER, eelevateDefender).map((n) => n.abilityId)).toContain("eelevate");
  });

  it("Commander surfaces an advisory note and never changes the damage number", () => {
    const commanderAttacker: DamageCombatant = { types: ["normal"], ability: COMMANDER, stats: STATS };
    const withAbility = calculateDamage(LETHAL_MOVE, commanderAttacker, { types: ["normal"], stats: STATS }, TYPE_CHART);
    const without = calculateDamage(LETHAL_MOVE, ATTACKER, { types: ["normal"], stats: STATS }, TYPE_CHART);
    expect(withAbility).toEqual(without);
    expect(getAdvisoryNotes(commanderAttacker, ATTACKER).map((n) => n.abilityId)).toContain("commander");
  });

  it("returns no notes when neither combatant has an advisory-flagged ability", () => {
    expect(getAdvisoryNotes(ATTACKER, { types: ["normal"], stats: STATS })).toEqual([]);
  });
});
