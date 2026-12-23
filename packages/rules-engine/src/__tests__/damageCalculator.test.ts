import { TYPE_CHART } from "@pokemon-champions/data";
import type { Ability, Item, Move } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { calculateDamage, getAutoWeather, getDamageRolls, type DamageCombatant } from "../damageCalculator.js";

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
  makesContact: true,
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
  makesContact: false,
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
  description: "Test description.",
  effects: [{ kind: "type-immunity", type: "water" }],
  provenance: PROVENANCE,
};

const SAND_FORCE: Ability = {
  id: "sand-force",
  name: "Sand Force",
  description: "Test description.",
  effects: [{ kind: "weather-move-power-boost", weather: "sand", moveTypes: ["ground", "rock", "steel"], multiplier: 1.3 }],
  provenance: PROVENANCE,
};

const SCRAPPY: Ability = {
  id: "scrappy",
  name: "Scrappy",
  description: "Test description.",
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
  makesContact: true,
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
  makesContact: true,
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
  makesContact: false,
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
  makesContact: false,
  provenance: PROVENANCE,
};

const ITEM_BASE = { isMegaStone: false, isBerry: false, megaFormId: null, requiresPokemonId: null, provenance: PROVENANCE };

const CHOICE_BAND: Item = {
  id: "choice-band",
  name: "Choice Band",
  effectText: "Boosts Attack by 50%.",
  effects: [{ kind: "stat-multiplier", stat: "attack", multiplier: 1.5 }],
  ...ITEM_BASE,
};

const CHOICE_SPECS: Item = {
  id: "choice-specs",
  name: "Choice Specs",
  effectText: "Boosts Sp. Atk by 50%.",
  effects: [{ kind: "stat-multiplier", stat: "specialAttack", multiplier: 1.5 }],
  ...ITEM_BASE,
};

const ASSAULT_VEST: Item = {
  id: "assault-vest",
  name: "Assault Vest",
  effectText: "Boosts Sp. Def by 50%.",
  effects: [{ kind: "stat-multiplier", stat: "specialDefense", multiplier: 1.5 }],
  ...ITEM_BASE,
};

const CHARCOAL: Item = {
  id: "charcoal",
  name: "Charcoal",
  effectText: "Boosts Fire-type move power by 20%.",
  effects: [{ kind: "move-type-power-boost", moveTypes: ["fire"], multiplier: 1.2 }],
  ...ITEM_BASE,
};

const LIFE_ORB: Item = {
  id: "life-orb",
  name: "Life Orb",
  effectText: "Boosts move power by 30%.",
  effects: [{ kind: "all-moves-power-boost", multiplier: 1.3 }],
  ...ITEM_BASE,
};

const EXPERT_BELT: Item = {
  id: "expert-belt",
  name: "Expert Belt",
  effectText: "Boosts supereffective move power by 20%.",
  effects: [{ kind: "super-effective-power-boost", multiplier: 1.2 }],
  ...ITEM_BASE,
};

const DROUGHT: Ability = {
  id: "drought",
  name: "Drought",
  description: "Test description.",
  effects: [{ kind: "auto-weather", weather: "sun" }],
  provenance: PROVENANCE,
};

const HUGE_POWER: Ability = {
  id: "huge-power",
  name: "Huge Power",
  description: "Test description.",
  effects: [{ kind: "stat-multiplier", stat: "attack", multiplier: 2 }],
  provenance: PROVENANCE,
};

const GUTS: Ability = {
  id: "guts",
  name: "Guts",
  description: "Test description.",
  effects: [{ kind: "status-stat-boost", stat: "attack", multiplier: 1.5 }, { kind: "ignore-burn-attack-drop" }],
  provenance: PROVENANCE,
};

const GUTS_ATTACKER: DamageCombatant = { types: ["normal"], ability: GUTS, stats: STATS };

const TOUGH_CLAWS: Ability = {
  id: "tough-claws",
  name: "Tough Claws",
  description: "Test description.",
  effects: [{ kind: "contact-move-power-boost", multiplier: 1.3 }],
  provenance: PROVENANCE,
};

const AERILATE: Ability = {
  id: "aerilate",
  name: "Aerilate",
  description: "Test description.",
  effects: [{ kind: "normal-type-override", toType: "flying", multiplier: 1.2 }],
  provenance: PROVENANCE,
};

const LIGHT_BALL: Item = {
  id: "light-ball",
  name: "Light Ball",
  effectText: "Doubles Attack and Sp. Atk when held by Pikachu.",
  effects: [{ kind: "stat-multiplier", stat: "attack", multiplier: 2 }],
  isMegaStone: false,
  isBerry: false,
  megaFormId: null,
  requiresPokemonId: "pikachu",
  provenance: PROVENANCE,
};

const OCCA_BERRY: Item = {
  id: "occa-berry",
  name: "Occa Berry",
  effectText: "Halves damage from a supereffective Fire-type move.",
  effects: [{ kind: "type-resist-berry", type: "fire", multiplier: 0.5, requiresSuperEffective: true }],
  ...ITEM_BASE,
};

const CHILAN_BERRY: Item = {
  id: "chilan-berry",
  name: "Chilan Berry",
  effectText: "Halves damage from any Normal-type move.",
  effects: [{ kind: "type-resist-berry", type: "normal", multiplier: 0.5, requiresSuperEffective: false }],
  ...ITEM_BASE,
};

const UNCONTACT_NORMAL_MOVE: Move = { ...NORMAL_MOVE, id: "test-earthquake-like", makesContact: false };

const METRONOME_ITEM: Item = {
  id: "metronome",
  name: "Metronome",
  effectText: "Boosts a move's power each time it's used consecutively.",
  effects: [],
  ...ITEM_BASE,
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
    // 87/102, not 86/102: the real Champions engine floors each modifier
    // stage separately (see ARCHITECTURE.md's integration entry), which can
    // differ from this suite's old single-combined-floor values by ~1.
    expect(result?.minDamage).toBe(87);
    expect(result?.maxDamage).toBe(103);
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

  it("boosts a physical attacker's Attack by 50% with Choice Band", () => {
    const bandedAttacker: DamageCombatant = { types: ["normal"], item: CHOICE_BAND, stats: STATS };
    const result = calculateDamage(NORMAL_MOVE, bandedAttacker, NORMAL_DEFENDER, TYPE_CHART);
    // 85/102, not 86/102: see the Sun test's per-stage-flooring comment above.
    expect(result).toEqual({ minDamage: 85, maxDamage: 102, minPercent: 42.5, maxPercent: 51, typeEffectivenessMultiplier: 1 });
  });

  it("boosts a special attacker's Sp. Atk by 50% with Choice Specs", () => {
    const specsAttacker: DamageCombatant = { types: ["normal"], item: CHOICE_SPECS, stats: STATS };
    const result = calculateDamage(NEUTRAL_SPECIAL_MOVE, specsAttacker, NORMAL_DEFENDER, TYPE_CHART);
    expect(result).toEqual({ minDamage: 57, maxDamage: 68, minPercent: 28.5, maxPercent: 34, typeEffectivenessMultiplier: 1 });
  });

  it("boosts a defender's Sp. Def by 50% with Assault Vest", () => {
    const vestedDefender: DamageCombatant = { types: ["normal"], item: ASSAULT_VEST, stats: STATS };
    const result = calculateDamage(NEUTRAL_SPECIAL_MOVE, NORMAL_ATTACKER, vestedDefender, TYPE_CHART);
    expect(result).toEqual({ minDamage: 26, maxDamage: 31, minPercent: 13, maxPercent: 15.5, typeEffectivenessMultiplier: 1 });
  });

  it("boosts a matching move type's power with a type-boosting item (Charcoal)", () => {
    const charcoalAttacker: DamageCombatant = { types: ["fire"], item: CHARCOAL, stats: STATS };
    const result = calculateDamage(PHYSICAL_FIRE_MOVE, charcoalAttacker, NORMAL_DEFENDER, TYPE_CHART);
    // 67/81, not 68/81: see the Sun test's per-stage-flooring comment above.
    expect(result).toEqual({ minDamage: 67, maxDamage: 81, minPercent: 33.5, maxPercent: 40.5, typeEffectivenessMultiplier: 1 });
  });

  it("doesn't boost a type-boosting item's power for a non-matching move type", () => {
    const charcoalAttacker: DamageCombatant = { types: ["fire"], item: CHARCOAL, stats: STATS };
    const withItem = calculateDamage(WATER_MOVE, charcoalAttacker, NORMAL_DEFENDER, TYPE_CHART);
    const withoutItem = calculateDamage(WATER_MOVE, { types: ["fire"], stats: STATS }, NORMAL_DEFENDER, TYPE_CHART);
    expect(withItem).toEqual(withoutItem);
  });

  it("boosts all move power by 30% with Life Orb", () => {
    const orbAttacker: DamageCombatant = { types: ["fire"], item: LIFE_ORB, stats: STATS };
    const result = calculateDamage(PHYSICAL_FIRE_MOVE, orbAttacker, NORMAL_DEFENDER, TYPE_CHART);
    // 75/90, not 75/88: see the Sun test's per-stage-flooring comment above.
    expect(result).toEqual({ minDamage: 75, maxDamage: 90, minPercent: 37.5, maxPercent: 45, typeEffectivenessMultiplier: 1 });
  });

  it("boosts a supereffective move's power by 20% with Expert Belt", () => {
    const beltAttacker: DamageCombatant = { types: ["normal"], item: EXPERT_BELT, stats: STATS };
    const result = calculateDamage(PHYSICAL_FIRE_MOVE, beltAttacker, GRASS_DEFENDER, TYPE_CHART);
    // 94/110, not 93/110: see the Sun test's per-stage-flooring comment above.
    expect(result).toEqual({ minDamage: 94, maxDamage: 110, minPercent: 47, maxPercent: 55, typeEffectivenessMultiplier: 2 });
  });

  it("doesn't boost Expert Belt's power for a neutral (non-supereffective) move", () => {
    const beltAttacker: DamageCombatant = { types: ["normal"], item: EXPERT_BELT, stats: STATS };
    const withItem = calculateDamage(PHYSICAL_FIRE_MOVE, beltAttacker, NORMAL_DEFENDER, TYPE_CHART);
    const withoutItem = calculateDamage(PHYSICAL_FIRE_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(withItem).toEqual(withoutItem);
  });

  it("doubles the attacker's effective Attack at +2 stages", () => {
    const boostedAttacker: DamageCombatant = { types: ["normal"], statStages: { attack: 2 }, stats: STATS };
    const result = calculateDamage(NORMAL_MOVE, boostedAttacker, NORMAL_DEFENDER, TYPE_CHART);
    expect(result).toEqual({ minDamage: 114, maxDamage: 135, minPercent: 57, maxPercent: 67.5, typeEffectivenessMultiplier: 1 });
  });

  it("halves the attacker's effective Attack at -2 stages", () => {
    const loweredAttacker: DamageCombatant = { types: ["normal"], statStages: { attack: -2 }, stats: STATS };
    const result = calculateDamage(NORMAL_MOVE, loweredAttacker, NORMAL_DEFENDER, TYPE_CHART);
    expect(result).toEqual({ minDamage: 30, maxDamage: 36, minPercent: 15, maxPercent: 18, typeEffectivenessMultiplier: 1 });
  });

  it("raises the defender's effective Defense at +1 stage", () => {
    const boostedDefender: DamageCombatant = { types: ["normal"], statStages: { defense: 1 }, stats: STATS };
    const result = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, boostedDefender, TYPE_CHART);
    expect(result).toEqual({ minDamage: 39, maxDamage: 46, minPercent: 19.5, maxPercent: 23, typeEffectivenessMultiplier: 1 });
  });

  it("applies a stat stage and an item's stat multiplier as two separate floored stages, not one combined fraction", () => {
    // Attack 101 at +1 stage floors to 151 (101 * 3/2 = 151.5), then Choice
    // Band's 1.5x floors that to 226 (151 * 1.5 = 226.5) - a single combined
    // multiply (101 * 1.5 * 1.5 = 227.25 -> 227) would be off by 1.
    const attacker: DamageCombatant = {
      types: ["water"],
      item: CHOICE_BAND,
      statStages: { attack: 1 },
      stats: { ...STATS, attack: 101 },
    };
    const neutralMove: Move = { ...NORMAL_MOVE, type: "normal" };
    const result = calculateDamage(neutralMove, attacker, NORMAL_DEFENDER, TYPE_CHART);
    expect(result?.minDamage).toBe(85);
    expect(result?.maxDamage).toBe(101);
  });

  it("doubles a Huge Power attacker's effective Attack", () => {
    const hugePowerAttacker: DamageCombatant = { types: ["normal"], ability: HUGE_POWER, stats: STATS };
    const withAbility = calculateDamage(NORMAL_MOVE, hugePowerAttacker, NORMAL_DEFENDER, TYPE_CHART);
    const without = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(withAbility!.minDamage).toBeGreaterThan(without!.minDamage * 1.5);
  });

  it("boosts a contact move's power by 30% with Tough Claws", () => {
    const toughClawsAttacker: DamageCombatant = { types: ["normal"], ability: TOUGH_CLAWS, stats: STATS };
    const withAbility = calculateDamage(NORMAL_MOVE, toughClawsAttacker, NORMAL_DEFENDER, TYPE_CHART);
    const without = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(withAbility!.minDamage).toBeGreaterThan(without!.minDamage);
  });

  it("doesn't boost Tough Claws' power for a non-contact move", () => {
    const toughClawsAttacker: DamageCombatant = { types: ["normal"], ability: TOUGH_CLAWS, stats: STATS };
    const withAbility = calculateDamage(UNCONTACT_NORMAL_MOVE, toughClawsAttacker, NORMAL_DEFENDER, TYPE_CHART);
    const without = calculateDamage(UNCONTACT_NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(withAbility).toEqual(without);
  });

  it("converts a Normal move to Flying (and boosts its power) with Aerilate", () => {
    // Normal vs Ghost is a raw 0x immunity; Aerilate makes this a Flying
    // move instead, which is neutral (1x) vs Ghost - proves the type
    // conversion applies to type effectiveness, not just power.
    const aerilateAttacker: DamageCombatant = { types: ["dragon", "flying"], ability: AERILATE, stats: STATS };
    const result = calculateDamage(NORMAL_MOVE, aerilateAttacker, GHOST_DEFENDER, TYPE_CHART);
    expect(result?.typeEffectivenessMultiplier).toBe(1);
    expect(result!.minDamage).toBeGreaterThan(0);

    const withoutAerilate: DamageCombatant = { types: ["dragon", "flying"], stats: STATS };
    const blocked = calculateDamage(NORMAL_MOVE, withoutAerilate, GHOST_DEFENDER, TYPE_CHART);
    expect(blocked!.typeEffectivenessMultiplier).toBe(0);
  });

  it("doesn't apply Aerilate's conversion to a non-Normal move", () => {
    const aerilateAttacker: DamageCombatant = { types: ["fire"], ability: AERILATE, stats: STATS };
    const withAbility = calculateDamage(PHYSICAL_FIRE_MOVE, aerilateAttacker, NORMAL_DEFENDER, TYPE_CHART);
    const without = calculateDamage(PHYSICAL_FIRE_MOVE, FIRE_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(withAbility).toEqual(without);
  });

  it("reports an ability's auto-set weather via getAutoWeather", () => {
    expect(getAutoWeather(DROUGHT)).toBe("sun");
    expect(getAutoWeather(HUGE_POWER)).toBeNull();
    expect(getAutoWeather(undefined)).toBeNull();
  });

  it("boosts a move's power with Metronome's manual streak multiplier", () => {
    // Metronome's boost requires actually holding the item (the engine's
    // own native check, see championsEngine.ts) - the old hand-rolled
    // formula applied this multiplier unconditionally regardless of the
    // combatant's item, which the Calculator UI only ever exercised with
    // Metronome equipped in practice; this fixture now matches that.
    const metronomeAttacker: DamageCombatant = { ...NORMAL_ATTACKER, item: METRONOME_ITEM };
    const withBoost = calculateDamage(NORMAL_MOVE, metronomeAttacker, NORMAL_DEFENDER, TYPE_CHART, {
      metronomeBoostMultiplier: 2,
    });
    const without = calculateDamage(NORMAL_MOVE, metronomeAttacker, NORMAL_DEFENDER, TYPE_CHART);
    expect(withBoost!.minDamage).toBeGreaterThan(without!.minDamage);
  });

  it("applies Light Ball's stat boost only when the holder's pokemonId matches", () => {
    const pikachu: DamageCombatant = { types: ["electric"], item: LIGHT_BALL, pokemonId: "pikachu", stats: STATS };
    const notPikachu: DamageCombatant = { types: ["electric"], item: LIGHT_BALL, pokemonId: "raichu", stats: STATS };
    const noPokemonId: DamageCombatant = { types: ["electric"], item: LIGHT_BALL, stats: STATS };
    const withBoost = calculateDamage(NORMAL_MOVE, pikachu, NORMAL_DEFENDER, TYPE_CHART);
    const withoutBoost = calculateDamage(NORMAL_MOVE, notPikachu, NORMAL_DEFENDER, TYPE_CHART);
    const withoutPokemonId = calculateDamage(NORMAL_MOVE, noPokemonId, NORMAL_DEFENDER, TYPE_CHART);
    const baseline = calculateDamage(NORMAL_MOVE, { types: ["electric"], stats: STATS }, NORMAL_DEFENDER, TYPE_CHART);
    expect(withBoost!.minDamage).toBeGreaterThan(withoutBoost!.minDamage);
    expect(withoutBoost).toEqual(baseline);
    expect(withoutPokemonId).toEqual(baseline);
  });

  it("halves damage from a supereffective Fire move with Occa Berry", () => {
    const berryDefender: DamageCombatant = { types: ["grass"], item: OCCA_BERRY, stats: STATS };
    const withBerry = calculateDamage(PHYSICAL_FIRE_MOVE, NORMAL_ATTACKER, berryDefender, TYPE_CHART);
    const without = calculateDamage(PHYSICAL_FIRE_MOVE, NORMAL_ATTACKER, GRASS_DEFENDER, TYPE_CHART);
    expect(withBerry!.minDamage).toBeLessThan(without!.minDamage);
  });

  it("doesn't apply Occa Berry's reduction to a non-supereffective Fire move", () => {
    const berryDefender: DamageCombatant = { types: ["normal"], item: OCCA_BERRY, stats: STATS };
    const withBerry = calculateDamage(PHYSICAL_FIRE_MOVE, FIRE_ATTACKER, berryDefender, TYPE_CHART);
    const without = calculateDamage(PHYSICAL_FIRE_MOVE, FIRE_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(withBerry).toEqual(without);
  });

  it("halves damage from any Normal-type move with Chilan Berry, unconditional on super-effectiveness", () => {
    // Normal is never super-effective against anything on the standard
    // chart, so Chilan Berry must not be gated on requiresSuperEffective
    // the way the other 17 type-resist Berries are.
    const berryDefender: DamageCombatant = { types: ["normal"], item: CHILAN_BERRY, stats: STATS };
    const withBerry = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, berryDefender, TYPE_CHART);
    const without = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(withBerry!.minDamage).toBeLessThan(without!.minDamage);
  });

  it("reduces a physical move's damage with Reflect (doubles-format 2732/4096 multiplier)", () => {
    const result = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, { screens: "reflect" });
    expect(result).toEqual({ minDamage: 39, maxDamage: 46, minPercent: 19.5, maxPercent: 23, typeEffectivenessMultiplier: 1 });
  });

  it("doesn't reduce a physical move's damage with Light Screen", () => {
    const withScreen = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, { screens: "light-screen" });
    const without = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(withScreen).toEqual(without);
  });

  it("reduces a special move's damage with Light Screen but not Reflect", () => {
    const withLightScreen = calculateDamage(NEUTRAL_SPECIAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, {
      screens: "light-screen",
    });
    const withReflect = calculateDamage(NEUTRAL_SPECIAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, {
      screens: "reflect",
    });
    const without = calculateDamage(NEUTRAL_SPECIAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(withLightScreen!.minDamage).toBeLessThan(without!.minDamage);
    expect(withReflect).toEqual(without);
  });

  it("reduces damage of both categories with Aurora Veil", () => {
    const physical = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, { screens: "aurora-veil" });
    const special = calculateDamage(NEUTRAL_SPECIAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, {
      screens: "aurora-veil",
    });
    const physicalBaseline = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    const specialBaseline = calculateDamage(NEUTRAL_SPECIAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(physical!.minDamage).toBeLessThan(physicalBaseline!.minDamage);
    expect(special!.minDamage).toBeLessThan(specialBaseline!.minDamage);
  });

  it("ignores screens on a critical hit", () => {
    const withScreenAndCrit = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, {
      screens: "reflect",
      isCriticalHit: true,
    });
    const critOnly = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, { isCriticalHit: true });
    expect(withScreenAndCrit).toEqual(critOnly);
  });

  it("cuts a spread move's power by 25%", () => {
    const result = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, { isSpreadMove: true });
    // 42/52, not 44/52: see the Sun test's per-stage-flooring comment above.
    expect(result?.minDamage).toBe(42);
    expect(result?.maxDamage).toBe(51);
  });

  it("halves a burned attacker's physical damage but not special damage", () => {
    const physical = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, { attackerStatus: "burn" });
    expect(physical?.minDamage).toBe(29);
    expect(physical?.maxDamage).toBe(34);

    const special = calculateDamage(NEUTRAL_SPECIAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, {
      attackerStatus: "burn",
    });
    const specialBaseline = calculateDamage(NEUTRAL_SPECIAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(special).toEqual(specialBaseline);
  });

  it("Guts: boosts Attack 1.5x while statused, from any status condition", () => {
    const baseline = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    const paralyzed = calculateDamage(NORMAL_MOVE, GUTS_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, {
      attackerStatus: "paralysis",
    });
    expect(paralyzed?.minDamage).toBeGreaterThan(baseline!.minDamage);
    // No status at all: Guts' boost doesn't apply.
    const healthy = calculateDamage(NORMAL_MOVE, GUTS_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(healthy).toEqual(baseline);
  });

  it("Guts: ignores its own burn's physical-damage halving, but still gets the status boost", () => {
    const burnedGuts = calculateDamage(NORMAL_MOVE, GUTS_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, { attackerStatus: "burn" });
    const paralyzedGuts = calculateDamage(NORMAL_MOVE, GUTS_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, {
      attackerStatus: "paralysis",
    });
    // Burn normally halves physical damage - Guts' ignore-burn-attack-drop
    // means a burned Guts attacker hits exactly as hard as one with any
    // other status (both just get the flat 1.5x Attack boost).
    expect(burnedGuts).toEqual(paralyzedGuts);

    // A non-Guts attacker's burn is still halved as normal.
    const burnedPlain = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, { attackerStatus: "burn" });
    expect(burnedPlain?.minDamage).toBe(29);
  });

  it("ignores a lowered attack stage on a critical hit", () => {
    const loweredAttacker: DamageCombatant = { types: ["normal"], statStages: { attack: -2 }, stats: STATS };
    const critWithDrop = calculateDamage(NORMAL_MOVE, loweredAttacker, NORMAL_DEFENDER, TYPE_CHART, { isCriticalHit: true });
    const critBaseline = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, { isCriticalHit: true });
    expect(critWithDrop).toEqual(critBaseline);
  });

  it("ignores a raised defense stage on a critical hit", () => {
    const boostedDefender: DamageCombatant = { types: ["normal"], statStages: { defense: 1 }, stats: STATS };
    const critWithBoost = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, boostedDefender, TYPE_CHART, { isCriticalHit: true });
    const critBaseline = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, { isCriticalHit: true });
    expect(critWithBoost).toEqual(critBaseline);
  });

  it("still applies a raised attack stage favorable to the attacker on a critical hit", () => {
    const boostedAttacker: DamageCombatant = { types: ["normal"], statStages: { attack: 2 }, stats: STATS };
    const critWithBoost = calculateDamage(NORMAL_MOVE, boostedAttacker, NORMAL_DEFENDER, TYPE_CHART, { isCriticalHit: true });
    const critBaseline = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, { isCriticalHit: true });
    expect(critWithBoost!.minDamage).toBeGreaterThan(critBaseline!.minDamage);
  });

  it("still applies a lowered defense stage favorable to the attacker on a critical hit", () => {
    const loweredDefender: DamageCombatant = { types: ["normal"], statStages: { defense: -2 }, stats: STATS };
    const critWithDrop = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, loweredDefender, TYPE_CHART, { isCriticalHit: true });
    const critBaseline = calculateDamage(NORMAL_MOVE, NORMAL_ATTACKER, NORMAL_DEFENDER, TYPE_CHART, { isCriticalHit: true });
    expect(critWithDrop!.minDamage).toBeGreaterThan(critBaseline!.minDamage);
  });
});

describe("getDamageRolls", () => {
  it("returns null for status moves, matching calculateDamage", () => {
    expect(getDamageRolls(STATUS_MOVE, FIRE_ATTACKER, NORMAL_DEFENDER, TYPE_CHART)).toBeNull();
  });

  it("returns 16 ascending rolls whose endpoints equal calculateDamage's min/max", () => {
    const rolls = getDamageRolls(PHYSICAL_FIRE_MOVE, FIRE_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    const result = calculateDamage(PHYSICAL_FIRE_MOVE, FIRE_ATTACKER, NORMAL_DEFENDER, TYPE_CHART);
    expect(rolls).toHaveLength(16);
    expect(rolls![0]).toBe(result!.minDamage);
    expect(rolls![15]).toBe(result!.maxDamage);
    for (let i = 1; i < rolls!.length; i++) {
      expect(rolls![i]).toBeGreaterThanOrEqual(rolls![i - 1]);
    }
  });

  it("returns 16 zeroes when the defender's ability grants immunity", () => {
    const immuneDefender: DamageCombatant = { types: ["normal"], ability: WATER_ABSORB, stats: STATS };
    const rolls = getDamageRolls(WATER_MOVE, NORMAL_ATTACKER, immuneDefender, TYPE_CHART);
    expect(rolls).toEqual(new Array(16).fill(0));
  });

  it("never returns a roll below 1 for a non-immune matchup", () => {
    const tinyAttacker: DamageCombatant = { types: ["normal"], stats: { ...STATS, attack: 1, specialAttack: 1 } };
    const hugeDefender: DamageCombatant = { types: ["normal"], stats: { ...STATS, defense: 500, specialDefense: 500 } };
    const weakMove: Move = { ...PHYSICAL_FIRE_MOVE, type: "normal", power: 10 };
    const rolls = getDamageRolls(weakMove, tinyAttacker, hugeDefender, TYPE_CHART);
    expect(rolls!.every((roll) => roll >= 1)).toBe(true);
  });
});
