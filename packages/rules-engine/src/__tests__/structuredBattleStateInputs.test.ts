import { TYPE_CHART } from "@pokemon-champions/data";
import type { Ability, Move } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { calculateDamage, type DamageCombatant } from "../damageCalculator.js";

// Phase 4: verifies the structured battle-state inputs (currentHp,
// defenderStatus, allyAbility, attackerFireBoostActive, abilityActive) are
// actually wired through to the vendored engine, not just accepted and
// silently dropped. Each of these backs a *native* ability in
// abilityCoverage.ts - the adapter previously hardcoded the defender's
// status to "none" and never passed currentHp at all, which would have
// made Marvel Scale and Multiscale permanently unreachable even though the
// registry correctly lists them as native.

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

const STATS = { hp: 200, attack: 150, defense: 100, specialAttack: 150, specialDefense: 100, speed: 100 };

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

const FIRE_MOVE: Move = { ...PHYSICAL_MOVE, id: "test-fire-punch", type: "fire" };

const PLAIN_ATTACKER: DamageCombatant = { types: ["normal"], stats: STATS };
const PLAIN_DEFENDER: DamageCombatant = { types: ["normal"], stats: STATS };

describe("currentHp wiring (Multiscale)", () => {
  const multiscaleDefender: DamageCombatant = { types: ["normal"], ability: ability("multiscale", "Multiscale"), stats: STATS };

  it("halves damage at full HP (currentHp omitted, defaults to full)", () => {
    const withAbility = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, multiscaleDefender, TYPE_CHART);
    const without = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART);
    expect(withAbility!.minDamage).toBeLessThan(without!.minDamage);
  });

  it("does not reduce damage once currentHp is below full", () => {
    const damaged: DamageCombatant = { ...multiscaleDefender, currentHp: STATS.hp - 1 };
    const withAbility = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, damaged, TYPE_CHART);
    const without = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, { ...PLAIN_DEFENDER, currentHp: STATS.hp - 1 }, TYPE_CHART);
    expect(withAbility).toEqual(without);
  });
});

describe("defenderStatus wiring (Marvel Scale)", () => {
  const marvelScaleDefender: DamageCombatant = { types: ["normal"], ability: ability("marvel-scale", "Marvel Scale"), stats: STATS };

  it("boosts Defense (reduces incoming physical damage) only while statused", () => {
    const statused = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, marvelScaleDefender, TYPE_CHART, { defenderStatus: "burn" });
    const healthy = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, marvelScaleDefender, TYPE_CHART);
    expect(statused!.minDamage).toBeLessThan(healthy!.minDamage);
  });
});

describe("allyAbility wiring (Friend Guard)", () => {
  it("reduces damage taken when the defender's ally has Friend Guard", () => {
    const guardedDefender: DamageCombatant = { ...PLAIN_DEFENDER, allyAbility: ability("friend-guard", "Friend Guard") };
    const withGuard = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, guardedDefender, TYPE_CHART);
    const without = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART);
    expect(withGuard!.minDamage).toBeLessThan(without!.minDamage);
  });

  it("has no effect when the attacker (not the defender) has an ally with Friend Guard", () => {
    const attackerWithGuardedAlly: DamageCombatant = { ...PLAIN_ATTACKER, allyAbility: ability("friend-guard", "Friend Guard") };
    const result = calculateDamage(PHYSICAL_MOVE, attackerWithGuardedAlly, PLAIN_DEFENDER, TYPE_CHART);
    const baseline = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART);
    expect(result).toEqual(baseline);
  });
});

describe("attackerFireBoostActive wiring (Flash Fire's persisted boost)", () => {
  it("boosts Fire-type move power even when the current ability is no longer Flash Fire (post-Mega-Evolution)", () => {
    // Simulates the named "Flash Fire after Mega Evolution" scenario: the
    // attacker's displayed ability has already changed (e.g. to the Mega
    // form's own ability), but the Fire Boost status persists - this is
    // exactly why it's modeled as a Field.Side flag instead of an
    // ability-name check (see ARCHITECTURE.md).
    const megaEvolvedAttacker: DamageCombatant = { ...PLAIN_ATTACKER, ability: ability("some-other-ability", "Some Other Ability") };
    const boosted = calculateDamage(FIRE_MOVE, megaEvolvedAttacker, PLAIN_DEFENDER, TYPE_CHART, { attackerFireBoostActive: true });
    const notBoosted = calculateDamage(FIRE_MOVE, megaEvolvedAttacker, PLAIN_DEFENDER, TYPE_CHART);
    expect(boosted!.minDamage).toBeGreaterThan(notBoosted!.minDamage);
  });

  it("has no effect on non-Fire moves", () => {
    const boosted = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART, { attackerFireBoostActive: true });
    const notBoosted = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART);
    expect(boosted).toEqual(notBoosted);
  });
});

describe("single-hit-per-call invariant against moves whose name resolves to the vendored engine's own multihit/Parental-Bond data", () => {
  // Regression guard for a real bug caught during Phase 4: a move whose
  // *name* happens to match a real multihit move in the engine's bundled
  // data (e.g. "Bullet Seed") used to return a nested number[][] (one
  // sub-array per hit) that calculateChampionsDamage's old flattening logic
  // would silently corrupt (sampling across hits instead of rolls). Forcing
  // `multihit: 1` in the Move override (championsEngine.ts) fixes this -
  // these tests use the exact bundled move name to prove it, not a
  // same-shape synthetic.
  it("does not crash or return corrupted values for a move named after a real multihit move", () => {
    const bulletSeed: Move = { ...PHYSICAL_MOVE, name: "Bullet Seed", type: "grass" };
    const result = calculateDamage(bulletSeed, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART);
    expect(result).not.toBeNull();
    expect(Number.isFinite(result!.minDamage)).toBe(true);
    expect(Number.isFinite(result!.maxDamage)).toBe(true);
    expect(result!.minDamage).toBeGreaterThan(0);
  });

  it("does not crash for an attacker with Parental Bond (whose own result.damage is a nested [main, child] array)", () => {
    const parentalBondAttacker: DamageCombatant = { ...PLAIN_ATTACKER, ability: ability("parental-bond", "Parental Bond") };
    const result = calculateDamage(PHYSICAL_MOVE, parentalBondAttacker, PLAIN_DEFENDER, TYPE_CHART);
    expect(result).not.toBeNull();
    expect(Number.isFinite(result!.minDamage)).toBe(true);
    expect(Number.isFinite(result!.maxDamage)).toBe(true);
  });
});

describe("abilityActive wiring (Intimidate)", () => {
  it("lowers the attacker's effective Attack stage only while active", () => {
    const intimidateDefender: DamageCombatant = {
      ...PLAIN_DEFENDER,
      ability: ability("intimidate", "Intimidate"),
      abilityActive: true,
    };
    const inactiveDefender: DamageCombatant = { ...intimidateDefender, abilityActive: false };

    const withIntimidate = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, intimidateDefender, TYPE_CHART);
    const withoutIntimidate = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, inactiveDefender, TYPE_CHART);
    expect(withIntimidate!.minDamage).toBeLessThan(withoutIntimidate!.minDamage);
  });
});
