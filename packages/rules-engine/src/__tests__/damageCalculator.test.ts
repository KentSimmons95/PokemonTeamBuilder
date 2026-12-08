import { TYPE_CHART } from "@pokemon-champions/data";
import type { Ability, Move } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { calculateDamage, type DamageCombatant } from "../damageCalculator.js";

const PROVENANCE = {
  sourceUrl: "https://example.com",
  retrievedAt: "2026-12-08",
  effectiveVersion: "Regulation M-D",
  verified: true,
};

// Round, synthetic stats (100/100) chosen so the damage formula produces
// clean numbers - not a real seeded species, matching how
// typeEffectiveness.test.ts uses synthetic abilities alongside the real
// TYPE_CHART.
const STATS = { hp: 200, attack: 100, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 };

const PHYSICAL_FIRE_MOVE: Move = {
  id: "test-fire-punch",
  name: "Test Fire Punch",
  type: "fire",
  category: "physical",
  power: 100,
  accuracy: 100,
  pp: 16,
  effectText: "No additional effect beyond dealing damage.",
  provenance: PROVENANCE,
};

const STATUS_MOVE: Move = {
  id: "test-growl",
  name: "Test Growl",
  type: "normal",
  category: "status",
  power: null,
  accuracy: 100,
  pp: 20,
  effectText: "Lowers the target's Attack stat by 1 stage.",
  provenance: PROVENANCE,
};

const FIRE_ATTACKER: DamageCombatant = { types: ["fire"], stats: STATS };
const NORMAL_ATTACKER: DamageCombatant = { types: ["normal"], stats: STATS };
const NORMAL_DEFENDER: DamageCombatant = { types: ["normal"], stats: STATS };
const GRASS_DEFENDER: DamageCombatant = { types: ["grass"], stats: STATS };
const ROCK_DEFENDER: DamageCombatant = { types: ["rock"], stats: STATS };

const WATER_ABSORB: Ability = {
  id: "water-absorb",
  name: "Water Absorb",
  effects: [{ kind: "type-immunity", type: "water" }],
  provenance: PROVENANCE,
};

const SAND_FORCE: Ability = {
  id: "sand-force",
  name: "Sand Force",
  effects: [{ kind: "weather-move-power-boost", weather: "sand", moveTypes: ["ground", "rock", "steel"], multiplier: 1.3 }],
  provenance: PROVENANCE,
};

const SCRAPPY: Ability = {
  id: "scrappy",
  name: "Scrappy",
  effects: [{ kind: "ignore-type-immunity", attackingTypes: ["normal", "fighting"] }],
  provenance: PROVENANCE,
};

const ROCK_MOVE: Move = {
  id: "test-rock-slide",
  name: "Test Rock Slide",
  type: "rock",
  category: "physical",
  power: 100,
  accuracy: 90,
  pp: 16,
  effectText: "No additional effect beyond dealing damage.",
  provenance: PROVENANCE,
};

const NORMAL_MOVE: Move = {
  id: "test-tackle",
  name: "Test Tackle",
  type: "normal",
  category: "physical",
  power: 100,
  accuracy: 100,
  pp: 20,
  effectText: "No additional effect beyond dealing damage.",
  provenance: PROVENANCE,
};

const GHOST_DEFENDER: DamageCombatant = { types: ["ghost"], stats: STATS };

const WATER_MOVE: Move = {
  id: "test-water-gun",
  name: "Test Water Gun",
  type: "water",
  category: "special",
  power: 100,
  accuracy: 100,
  pp: 20,
  effectText: "No additional effect beyond dealing damage.",
  provenance: PROVENANCE,
};

// Electric vs Rock is neutral (1x) in the real chart - used for the
// Sandstorm test so the expected numbers aren't also entangled with a
// type-effectiveness multiplier.
const NEUTRAL_SPECIAL_MOVE: Move = {
  id: "test-thunderbolt",
  name: "Test Thunderbolt",
  type: "electric",
  category: "special",
  power: 100,
  accuracy: 100,
  pp: 16,
  effectText: "No additional effect beyond dealing damage.",
  provenance: PROVENANCE,
};

describe("calculateDamage", () => {
  it("returns null for status moves and null-power moves", () => {
    expect(calculateDamage(STATUS_MOVE, FIRE_ATTACKER, NORMAL_DEFENDER, TYPE_CHART)).toBeNull();
  });

  it("computes a min-max range with STAB applied", () => {
    // Fire vs Normal is neutral (1x); attacker has STAB (1.5x).
    const result = calculateDamage(PHYSICAL_FIRE_MOVE, FIRE_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(result).toEqual({ minDamage: 58, maxDamage: 69, minPercent: 29, maxPercent: 34.5, typeEffectivenessMultiplier: 1 });
  });

  it("stacks a critical hit on top of STAB", () => {
    const result = calculateDamage(PHYSICAL_FIRE_MOVE, FIRE_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, {
      isCriticalHit: true,
    });
    expect(result?.minDamage).toBe(87);
    expect(result?.maxDamage).toBe(103);
  });

  it("boosts same-type move power in Sun", () => {
    const result = calculateDamage(PHYSICAL_FIRE_MOVE, FIRE_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, {
      weather: "sun",
    });
    expect(result?.minDamage).toBe(86);
    expect(result?.maxDamage).toBe(102);
  });

  it("boosts a Rock-type defender's Sp. Def by 1.5x in Sandstorm for a special move", () => {
    const result = calculateDamage(NEUTRAL_SPECIAL_MOVE, NORMAL_ATTACKER, ROCK_DEFENDER, TYPE_CHART, {
      weather: "sand",
    });
    expect(result?.minDamage).toBe(26);
    expect(result?.maxDamage).toBe(31);
  });

  it("applies the raw chart multiplier when no ability modifies it", () => {
    // Fire vs Grass is super-effective (2x); no STAB (attacker is Normal-type here).
    const result = calculateDamage(PHYSICAL_FIRE_MOVE, NORMAL_ATTACKER, GRASS_DEFENDER, TYPE_CHART);
    expect(result?.typeEffectivenessMultiplier).toBe(2);
  });

  it("returns a zeroed result when the defender's ability grants immunity", () => {
    const immuneDefender: DamageCombatant = { types: ["normal"], ability: WATER_ABSORB, stats: STATS };
    const result = calculateDamage(WATER_MOVE, NORMAL_ATTACKER, immuneDefender, TYPE_CHART);
    expect(result).toEqual({ minDamage: 0, maxDamage: 0, minPercent: 0, maxPercent: 0, typeEffectivenessMultiplier: 0 });
  });

  it("boosts a Rock/Ground/Steel move's power by 30% in Sandstorm for an attacker with Sand Force", () => {
    const rockAttacker: DamageCombatant = { types: ["rock"], ability: SAND_FORCE, stats: STATS };
    const withoutSandForce = calculateDamage(ROCK_MOVE, { types: ["rock"], stats: STATS }, NORMAL_DEFENDER, TYPE_CHART, {
      weather: "sand",
    });
    const withSandForce = calculateDamage(ROCK_MOVE, rockAttacker, NORMAL_DEFENDER, TYPE_CHART, { weather: "sand" });
    expect(withSandForce!.minDamage).toBeGreaterThan(withoutSandForce!.minDamage);
    expect(withSandForce!.maxDamage).toBeGreaterThan(withoutSandForce!.maxDamage);
  });

  it("does not boost Sand Force's power outside Sandstorm or for a non-matching move type", () => {
    const rockAttacker: DamageCombatant = { types: ["rock"], ability: SAND_FORCE, stats: STATS };
    const noWeather = calculateDamage(ROCK_MOVE, rockAttacker, NORMAL_DEFENDER, TYPE_CHART);
    const baseline = calculateDamage(ROCK_MOVE, { types: ["rock"], stats: STATS }, NORMAL_DEFENDER, TYPE_CHART);
    expect(noWeather).toEqual(baseline);
  });

  it("lets a Scrappy attacker's Normal move hit a Ghost-type defender instead of being blocked", () => {
    const scrappyAttacker: DamageCombatant = { types: ["normal"], ability: SCRAPPY, stats: STATS };
    const blocked = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, GHOST_DEFENDER, TYPE_CHART);
    const bypassed = calculateDamage(NORMAL_MOVE, scrappyAttacker, GHOST_DEFENDER, TYPE_CHART);
    expect(blocked).toEqual({ minDamage: 0, maxDamage: 0, minPercent: 0, maxPercent: 0, typeEffectivenessMultiplier: 0 });
    expect(bypassed!.typeEffectivenessMultiplier).toBe(1);
    expect(bypassed!.minDamage).toBeGreaterThan(0);
  });

  it("never returns damage below 1", () => {
    const tinyAttacker: DamageCombatant = { types: ["normal"], stats: { ...STATS, attack: 1, specialAttack: 1 } };
    const hugeDefender: DamageCombatant = { types: ["normal"], stats: { ...STATS, defense: 500, specialDefense: 500 } };
    const weakMove: Move = { ...PHYSICAL_FIRE_MOVE, type: "normal", power: 10 };
    const result = calculateDamage(weakMove, tinyAttacker, hugeDefender, TYPE_CHART);
    expect(result?.minDamage).toBeGreaterThanOrEqual(1);
    expect(result?.maxDamage).toBeGreaterThanOrEqual(1);
  });
});
