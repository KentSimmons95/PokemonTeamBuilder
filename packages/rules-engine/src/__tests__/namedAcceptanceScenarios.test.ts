import { ABILITY_FIXTURE, ITEM_FIXTURE, MOVE_FIXTURE, TYPE_CHART } from "@pokemon-champions/data";
import type { Ability, Item, Move } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { calculateDamage, type DamageCombatant } from "../damageCalculator.js";
import { getDamageExplanation } from "../damageExplanation.js";

// The task's own ten named acceptance scenarios, plus the three extra
// interactions the plan called out (Stalwart vs. Substitute, Special
// Order's no-double-apply guard, Intimidate) - using REAL seeded
// ability/item/move data (not synthetic stand-ins) wherever a real entry
// exists, so this file doubles as a trustworthy end-to-end checklist
// against this project's own verified data, not just the engine in
// isolation. Several of these mechanics already have deeper unit coverage
// elsewhere (customAbilityExtensions.test.ts, structuredBattleStateInputs.test.ts) -
// this file is the explicit, named checklist a reviewer can scan against
// the task's own wording, not a replacement for those.

function findAbility(id: string): Ability {
  const ability = ABILITY_FIXTURE.find((a) => a.id === id);
  if (!ability) throw new Error(`Fixture ability "${id}" not found - has it been renamed/removed?`);
  return ability;
}

function findItem(id: string): Item {
  const item = ITEM_FIXTURE.find((i) => i.id === id);
  if (!item) throw new Error(`Fixture item "${id}" not found - has it been renamed/removed?`);
  return item;
}

function findMove(id: string): Move {
  const move = MOVE_FIXTURE.find((m) => m.id === id);
  if (!move) throw new Error(`Fixture move "${id}" not found - has it been renamed/removed?`);
  return move;
}

const STATS = { hp: 200, attack: 120, defense: 80, specialAttack: 120, specialDefense: 80, speed: 100 };

const PLAIN_ATTACKER: DamageCombatant = { types: ["normal"], stats: STATS };
const PLAIN_DEFENDER: DamageCombatant = { types: ["normal"], stats: STATS };

const PHYSICAL_MOVE: Move = {
  id: "test-tackle",
  name: "Tackle",
  type: "normal",
  category: "physical",
  power: 80,
  accuracy: 100,
  pp: 20,
  effectText: "No additional effect beyond dealing damage.",
  makesContact: true,
  provenance: { sourceUrl: "https://example.com", retrievedAt: "2026-12-23", effectiveVersion: "Regulation M-D", verified: true },
};

describe("1. Full HP vs. damaged Multiscale", () => {
  it("halves damage only while the holder is at exactly full HP", () => {
    const multiscale = findAbility("multiscale");
    const fullHp: DamageCombatant = { ...PLAIN_DEFENDER, ability: multiscale };
    const damaged: DamageCombatant = { ...PLAIN_DEFENDER, ability: multiscale, currentHp: STATS.hp - 1 };

    const fullHpResult = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, fullHp, TYPE_CHART)!;
    const damagedResult = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, damaged, TYPE_CHART)!;
    const noAbilityResult = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART)!;

    expect(fullHpResult.minDamage).toBeLessThan(noAbilityResult.minDamage);
    expect(damagedResult).toEqual(noAbilityResult);
  });
});

describe("2. Guts vs. burn", () => {
  it("boosts Attack 1.5x while burned and skips the burn-halving penalty", () => {
    const guts = findAbility("guts");
    const gutsAttacker: DamageCombatant = { ...PLAIN_ATTACKER, ability: guts };

    const healthyBaseline = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART)!;
    const burnedGuts = calculateDamage(PHYSICAL_MOVE, gutsAttacker, PLAIN_DEFENDER, TYPE_CHART, { attackerStatus: "burn" })!;
    const burnedPlain = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART, { attackerStatus: "burn" })!;

    // Guts while burned must deal MORE than a healthy attacker (the 1.5x
    // boost outweighs skipping the halving it would otherwise also skip
    // benefiting from), and strictly more than a non-Guts burned attacker.
    expect(burnedGuts.minDamage).toBeGreaterThan(healthyBaseline.minDamage);
    expect(burnedGuts.minDamage).toBeGreaterThan(burnedPlain.minDamage);
  });
});

describe("3. Mold Breaker vs. Levitate", () => {
  it("ignores Levitate's Ground immunity, but only with Mold Breaker", () => {
    const levitate = findAbility("levitate");
    const moldBreaker = findAbility("mold-breaker");
    const groundMove: Move = { ...PHYSICAL_MOVE, type: "ground" };
    const levitatingDefender: DamageCombatant = { ...PLAIN_DEFENDER, ability: levitate };
    const moldBreakerAttacker: DamageCombatant = { ...PLAIN_ATTACKER, ability: moldBreaker };

    const blocked = calculateDamage(groundMove, PLAIN_ATTACKER, levitatingDefender, TYPE_CHART);
    const bypassed = calculateDamage(groundMove, moldBreakerAttacker, levitatingDefender, TYPE_CHART);

    expect(blocked).toMatchObject({ minDamage: 0, maxDamage: 0 });
    expect(bypassed!.minDamage).toBeGreaterThan(0);
  });
});

describe("4. Unaware vs. stat boosts", () => {
  it("ignores the defender's own raised Defense stage when the ATTACKER has Unaware", () => {
    const unaware = findAbility("unaware");
    const unawareAttacker: DamageCombatant = { ...PLAIN_ATTACKER, ability: unaware };
    const boostedDefender: DamageCombatant = { ...PLAIN_DEFENDER, statStages: { defense: 2 } };

    const withoutUnaware = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, boostedDefender, TYPE_CHART)!;
    const withUnaware = calculateDamage(PHYSICAL_MOVE, unawareAttacker, boostedDefender, TYPE_CHART)!;
    const noBoostBaseline = calculateDamage(PHYSICAL_MOVE, unawareAttacker, PLAIN_DEFENDER, TYPE_CHART)!;

    expect(withUnaware.minDamage).toBeGreaterThan(withoutUnaware.minDamage);
    expect(withUnaware).toEqual(noBoostBaseline);
  });

  it("ignores the attacker's own raised Attack stage when the DEFENDER has Unaware", () => {
    const unaware = findAbility("unaware");
    const unawareDefender: DamageCombatant = { ...PLAIN_DEFENDER, ability: unaware };
    const boostedAttacker: DamageCombatant = { ...PLAIN_ATTACKER, statStages: { attack: 2 } };

    const withoutUnaware = calculateDamage(PHYSICAL_MOVE, boostedAttacker, PLAIN_DEFENDER, TYPE_CHART)!;
    const withUnaware = calculateDamage(PHYSICAL_MOVE, boostedAttacker, unawareDefender, TYPE_CHART)!;
    const noBoostBaseline = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, unawareDefender, TYPE_CHART)!;

    expect(withUnaware.minDamage).toBeLessThan(withoutUnaware.minDamage);
    expect(withUnaware).toEqual(noBoostBaseline);
  });
});

describe("5. Sheer Force vs. Life Orb", () => {
  it("stacks Sheer Force's power boost (secondary-effect moves) with Life Orb's own boost", () => {
    const sheerForce = findAbility("sheer-force");
    const lifeOrb = findItem("life-orb");
    // Flamethrower has a real secondary effect (burn chance) recognized by
    // the vendored engine's own bundled move data (move.secondaries===true,
    // confirmed by direct inspection) - Sheer Force's check is keyed off
    // exactly that field, not anything this project's own Move schema
    // tracks, so a move with no real secondary (e.g. Tackle) wouldn't
    // exercise this at all.
    const flamethrower = findMove("flamethrower");

    const baseline = calculateDamage(flamethrower, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART)!;
    const withSheerForce = calculateDamage(flamethrower, { ...PLAIN_ATTACKER, ability: sheerForce }, PLAIN_DEFENDER, TYPE_CHART)!;
    const withLifeOrb = calculateDamage(flamethrower, { ...PLAIN_ATTACKER, item: lifeOrb }, PLAIN_DEFENDER, TYPE_CHART)!;
    const withBoth = calculateDamage(
      flamethrower,
      { ...PLAIN_ATTACKER, ability: sheerForce, item: lifeOrb },
      PLAIN_DEFENDER,
      TYPE_CHART,
    )!;

    expect(withSheerForce.minDamage).toBeGreaterThan(baseline.minDamage);
    expect(withLifeOrb.minDamage).toBeGreaterThan(baseline.minDamage);
    // Both boosts active must deal strictly more than either alone - they
    // stack multiplicatively, not override one another.
    expect(withBoth.minDamage).toBeGreaterThan(withSheerForce.minDamage);
    expect(withBoth.minDamage).toBeGreaterThan(withLifeOrb.minDamage);
  });
});

describe("6. Sturdy vs. multihit moves", () => {
  it("protects only the first hit of a multi-hit sequence, from exactly full HP", () => {
    const sturdy = findAbility("sturdy");
    const lethalMove: Move = { ...PHYSICAL_MOVE, power: 255 };
    const sturdyDefender: DamageCombatant = { ...PLAIN_DEFENDER, ability: sturdy };

    const firstHit = calculateDamage(lethalMove, PLAIN_ATTACKER, sturdyDefender, TYPE_CHART, { hitNumber: 1 })!;
    const secondHit = calculateDamage(lethalMove, PLAIN_ATTACKER, sturdyDefender, TYPE_CHART, { hitNumber: 2 })!;

    expect(firstHit.maxDamage).toBe(STATS.hp - 1);
    expect(secondHit.maxDamage).toBeGreaterThan(STATS.hp - 1);
  });
});

describe("7. Mega Sol during rain", () => {
  it("treats Weather Ball as Fire-type and sun-boosted even while Rain is actually active", () => {
    const megaSol = findAbility("mega-sol");
    const weatherBall = findMove("weather-ball");
    const megaSolAttacker: DamageCombatant = { ...PLAIN_ATTACKER, ability: megaSol };
    // Grass is weak to Fire (2x) but resists Water (0.5x) - a large enough
    // gap that Mega Sol forcing Fire-type treatment under real Rain (which
    // would otherwise make Weather Ball a resisted Water-type hit) is
    // unambiguous from the damage number alone. NOTE: this project's own
    // `typeEffectivenessMultiplier` display field uses the move's static
    // listed type (Normal, for Weather Ball) rather than the real engine's
    // dynamically-resolved one - a known, pre-existing display-only
    // limitation (see championsEngine.ts's `describeRawDesc`'s `moveType`
    // line and ARCHITECTURE.md), so this test asserts on the actual damage
    // numbers (always correct - they come from the real engine regardless)
    // and the breakdown's own "Effective move type" line, not that field.
    const grassDefender: DamageCombatant = { ...PLAIN_DEFENDER, types: ["grass"] };

    const withoutMegaSol = calculateDamage(weatherBall, PLAIN_ATTACKER, grassDefender, TYPE_CHART, { weather: "rain" })!;
    const withMegaSol = calculateDamage(weatherBall, megaSolAttacker, grassDefender, TYPE_CHART, { weather: "rain" })!;

    // Mega Sol forces Fire-type (super effective, boosted) despite real
    // Rain, which would otherwise make this a resisted Water-type hit.
    expect(withMegaSol.minDamage).toBeGreaterThan(withoutMegaSol.minDamage);

    const explanation = getDamageExplanation(weatherBall, megaSolAttacker, grassDefender, TYPE_CHART, { weather: "rain" });
    expect(explanation!.breakdown).toContain("Effective move type for this hit: Fire.");
  });
});

describe("8. Flash Fire after Mega Evolution", () => {
  it("keeps boosting Fire-type moves via the Fire Boost flag even once the current ability is no longer Flash Fire", () => {
    // The attacker's displayed ability has already changed (e.g. to the
    // Mega form's own ability) - Flash Fire's boost is a Field.Side flag,
    // never an ability-name check, which is exactly why it survives this
    // (see ARCHITECTURE.md and attackerFireBoostActive's own doc comment).
    const postMegaAbility = findAbility("intimidate");
    const megaEvolvedAttacker: DamageCombatant = { ...PLAIN_ATTACKER, ability: postMegaAbility };
    const fireMove: Move = { ...PHYSICAL_MOVE, type: "fire" };

    const boosted = calculateDamage(fireMove, megaEvolvedAttacker, PLAIN_DEFENDER, TYPE_CHART, { attackerFireBoostActive: true })!;
    const notBoosted = calculateDamage(fireMove, megaEvolvedAttacker, PLAIN_DEFENDER, TYPE_CHART)!;

    expect(boosted.minDamage).toBeGreaterThan(notBoosted.minDamage);
  });
});

describe("9. Toxic Boost while poisoned", () => {
  it("doubles physical move power (Champions' own +100%, not mainline's +50%) only while poisoned", () => {
    const toxicBoost = findAbility("toxic-boost");
    const toxicBoostAttacker: DamageCombatant = { ...PLAIN_ATTACKER, ability: toxicBoost };

    const healthy = calculateDamage(PHYSICAL_MOVE, toxicBoostAttacker, PLAIN_DEFENDER, TYPE_CHART)!;
    const poisoned = calculateDamage(PHYSICAL_MOVE, toxicBoostAttacker, PLAIN_DEFENDER, TYPE_CHART, { attackerStatus: "poison" })!;
    const noAbilityBaseline = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART)!;

    expect(healthy).toEqual(noAbilityBaseline);
    // Roughly double, allowing for the engine's own per-stage rounding.
    expect(poisoned.minDamage).toBeGreaterThanOrEqual(Math.floor(healthy.minDamage * 1.9));
  });
});

describe("10. Friend Guard in doubles", () => {
  it("reduces damage to the defender when its doubles partner has Friend Guard", () => {
    const friendGuard = findAbility("friend-guard");
    const guardedDefender: DamageCombatant = { ...PLAIN_DEFENDER, allyAbility: friendGuard };

    const withGuard = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, guardedDefender, TYPE_CHART)!;
    const without = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART)!;

    expect(withGuard.minDamage).toBeLessThan(without.minDamage);
  });
});

describe("Extra: Stalwart vs. Substitute", () => {
  it("bypasses a Substitute that would otherwise block the hit entirely", () => {
    const stalwart = findAbility("stalwart");
    const stalwartAttacker: DamageCombatant = { ...PLAIN_ATTACKER, ability: stalwart };
    const substituteDefender: DamageCombatant = { ...PLAIN_DEFENDER, hasSubstitute: true };

    const blocked = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, substituteDefender, TYPE_CHART);
    const bypassed = calculateDamage(PHYSICAL_MOVE, stalwartAttacker, substituteDefender, TYPE_CHART);

    expect(blocked).toMatchObject({ minDamage: 0, maxDamage: 0 });
    expect(bypassed!.minDamage).toBeGreaterThan(0);
  });
});

describe("Extra: Special Order does not double-apply", () => {
  it("applies its automatic +1 Sp. Atk exactly once, even when the user also sets a manual stat stage", () => {
    // Regression test for the exact mistake this project's own ability
    // audit caught and corrected (see ARCHITECTURE.md's "Corrections"
    // section): Special Order's +1 Sp. Atk on entry is native to the
    // vendored engine (checkEntryBoostAbilities) - this project's own
    // adapter must never ALSO apply it manually. A manual stat-stage input
    // from the user represents stages already in effect for some OTHER
    // reason (e.g. a prior Nasty Plot) and must stack additively with the
    // automatic one, not be mistaken for it or duplicate it.
    const specialOrder = findAbility("special-order");
    const specialMove: Move = { ...PHYSICAL_MOVE, category: "special", type: "normal" };

    const noAbility = calculateDamage(specialMove, PLAIN_ATTACKER, PLAIN_DEFENDER, TYPE_CHART)!;
    const withAbility: DamageCombatant = { ...PLAIN_ATTACKER, ability: specialOrder };
    const specialOrderOnly = calculateDamage(specialMove, withAbility, PLAIN_DEFENDER, TYPE_CHART)!;
    // The automatic +1 stage should match a manually-set +1 stage on a
    // Pokemon with NO ability at all - if Special Order's effect were
    // somehow applied twice, this would instead match +2.
    const manualPlusOne: DamageCombatant = { ...PLAIN_ATTACKER, statStages: { specialAttack: 1 } };
    const manualPlusOneResult = calculateDamage(specialMove, manualPlusOne, PLAIN_DEFENDER, TYPE_CHART)!;
    const manualPlusTwo: DamageCombatant = { ...PLAIN_ATTACKER, statStages: { specialAttack: 2 } };
    const manualPlusTwoResult = calculateDamage(specialMove, manualPlusTwo, PLAIN_DEFENDER, TYPE_CHART)!;

    expect(specialOrderOnly.minDamage).toBeGreaterThan(noAbility.minDamage);
    expect(specialOrderOnly).toEqual(manualPlusOneResult);
    expect(specialOrderOnly).not.toEqual(manualPlusTwoResult);
  });
});

describe("Extra: Intimidate", () => {
  it("lowers the attacker's effective Attack by 1 stage only while active", () => {
    const intimidate = findAbility("intimidate");
    const intimidateDefender: DamageCombatant = { ...PLAIN_DEFENDER, ability: intimidate, abilityActive: true };
    const inactive: DamageCombatant = { ...intimidateDefender, abilityActive: false };

    const withIntimidate = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, intimidateDefender, TYPE_CHART)!;
    const withoutIntimidate = calculateDamage(PHYSICAL_MOVE, PLAIN_ATTACKER, inactive, TYPE_CHART)!;

    expect(withIntimidate.minDamage).toBeLessThan(withoutIntimidate.minDamage);
  });
});
