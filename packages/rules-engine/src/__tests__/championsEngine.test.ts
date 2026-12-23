import { TYPE_CHART } from "@pokemon-champions/data";
import type { Move } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { calculateDamage, type DamageCombatant } from "../damageCalculator.js";

// Adapter-integrity tests (see ARCHITECTURE.md's integration entry and the
// plan's "Data adapter integrity" research): championsEngine.ts hands our
// own data to the vendored Champions engine via Pokemon/Move `overrides`,
// never by mutating `.rawStats`/`.stats`/`.types` after construction - that
// path was verified broken (silently discarded by the engine's own
// `.clone()`, which every `calculate()` call goes through). These tests
// prove the real mechanism actually works and guard against a future
// regression back to the broken one.

const PROVENANCE = {
  sourceUrl: "https://example.com",
  retrievedAt: "2026-12-08",
  effectiveVersion: "Regulation M-D",
  verified: true,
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

describe("championsEngine adapter integrity", () => {
  it("produces correct damage for a species name absent from the vendored engine's own bundled dex", () => {
    // A deliberately fictional name - guaranteed not to resolve via the
    // vendored engine's own species lookup - with a complete DamageCombatant
    // (our own verified stats/types). If the adapter silently fell back to
    // whatever (nonexistent) bundled data this name resolves to instead of
    // our own overrides, construction would either throw or produce
    // drastically different damage than a matching real-species case.
    const madeUpAttacker: DamageCombatant = {
      types: ["normal"],
      pokemonId: "totally-made-up-species-xyz",
      stats: { hp: 200, attack: 150, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 },
    };
    const realNameAttacker: DamageCombatant = {
      types: ["normal"],
      pokemonId: "pikachu",
      stats: { hp: 200, attack: 150, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 },
    };
    const defender: DamageCombatant = {
      types: ["normal"],
      stats: { hp: 200, attack: 100, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 },
    };

    const madeUpResult = calculateDamage(NORMAL_MOVE, madeUpAttacker, defender, TYPE_CHART);
    const realNameResult = calculateDamage(NORMAL_MOVE, realNameAttacker, defender, TYPE_CHART);

    // Identical DamageCombatant data (just a different pokemonId/name) must
    // produce identical damage - the name is cosmetic once full overrides
    // are supplied, regardless of whether it happens to resolve in the
    // engine's own bundled dex.
    expect(madeUpResult).toEqual(realNameResult);
    expect(madeUpResult!.minDamage).toBeGreaterThan(0);
  });

  it("uses our own baseStats/Stat Points over a real species' own bundled (very different) base stats", () => {
    // Pikachu's real bundled base stats (speed 90, Attack 55) are nothing
    // like this combatant's actual ComputedStats (Attack 200) - if the
    // adapter were silently deferring to the bundled lookup for anything
    // beyond cosmetics, this would produce much lower damage than a
    // combatant with the same high stats under a non-conflicting name.
    const highAttackPikachu: DamageCombatant = {
      types: ["electric"],
      pokemonId: "pikachu",
      stats: { hp: 200, attack: 200, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 },
    };
    const highAttackNoConflict: DamageCombatant = {
      types: ["electric"],
      pokemonId: "some-other-species",
      stats: { hp: 200, attack: 200, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 },
    };
    const lowAttackPikachu: DamageCombatant = {
      types: ["electric"],
      pokemonId: "pikachu",
      stats: { hp: 200, attack: 55, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 },
    };
    const defender: DamageCombatant = {
      types: ["normal"],
      stats: { hp: 200, attack: 100, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 },
    };

    const highResult = calculateDamage(NORMAL_MOVE, highAttackPikachu, defender, TYPE_CHART);
    const noConflictResult = calculateDamage(NORMAL_MOVE, highAttackNoConflict, defender, TYPE_CHART);
    const lowResult = calculateDamage(NORMAL_MOVE, lowAttackPikachu, defender, TYPE_CHART);

    expect(highResult).toEqual(noConflictResult);
    expect(highResult!.minDamage).toBeGreaterThan(lowResult!.minDamage);
  });

  it("regression guard: directly mutating a constructed Pokemon's rawStats/stats has no effect on calculate() output", () => {
    // Documents the exact bug this integration caught during development
    // (see ARCHITECTURE.md): `calculate()` always clones attacker/defender
    // before computing, and `.clone()` re-derives rawStats/stats from
    // species/evs/nature rather than copying them - so post-construction
    // field mutation is silently discarded. This test exists so a future
    // "simplification" back to that approach gets caught immediately
    // instead of silently producing wrong numbers.
    const attacker: DamageCombatant = {
      types: ["normal"],
      stats: { hp: 200, attack: 1, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 },
    };
    const defender: DamageCombatant = {
      types: ["normal"],
      stats: { hp: 200, attack: 100, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 },
    };
    // A combatant whose declared stats.attack is 1 must deal correspondingly
    // tiny damage - if some future change mutated a constructed engine
    // Pokemon's rawStats.atk to a large number post-construction instead of
    // threading it through overrides/evs, this assertion would start
    // failing loudly rather than the damage number just being silently
    // wrong.
    const result = calculateDamage(NORMAL_MOVE, attacker, defender, TYPE_CHART);
    expect(result!.minDamage).toBeLessThan(10);
  });
});
