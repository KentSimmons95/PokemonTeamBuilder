import type { Ability, BaseStats, Item, Move, PokemonType, StatAlignment, StatAllocation } from "@pokemon-champions/schemas";
import { calculateDamage, type DamageCalculatorOptions, type DamageCombatant, type DamageRelevantStatKey } from "./damageCalculator.js";
import { calculateStats } from "./stats.js";
import { MAX_TOTAL_STAT_POINTS } from "./statAllocation.js";
import type { TypeChart } from "./typeEffectiveness.js";

// Reverse lookup for calculateDamage: given an observed %HP range and one
// side's otherwise-fully-known build, finds which Stat Point values (0-32)
// for the one offense/defense stat the move's category actually uses are
// consistent with it. Unlike DamageCombatant (damageCalculator.ts), this
// takes baseStats/statAllocation/statAlignment separately rather than one
// pre-computed ComputedStats - it needs to recompute the stat at every
// candidate Stat Point value.
export interface PreStatCombatant {
  types: readonly PokemonType[];
  ability?: Ability;
  item?: Item;
  pokemonId?: string;
  baseStats: BaseStats;
  statAllocation: StatAllocation;
  statAlignment: StatAlignment;
  statStages?: Partial<Record<DamageRelevantStatKey, number>>;
  // Same structured battle-state fields as DamageCombatant
  // (damageCalculator.ts) - currentHp is intentionally an absolute value
  // here too (not a percent), computed by the caller against whichever
  // stat this candidate run produces, same as DamageCombatant's own
  // contract.
  currentHp?: number;
  hasSubstitute?: boolean;
  disguiseIntact?: boolean;
  abilityActive?: boolean;
  allyAbility?: DamageCombatant["allyAbility"];
}

export interface StatPointCandidate {
  statPoints: number;
  resultingStat: number;
  minPercent: number;
  maxPercent: number;
  // Whether this value, combined with the rest of this side's allocation
  // (as given), would push the 6-stat total over MAX_TOTAL_STAT_POINTS.
  exceedsStatPointCap: boolean;
}

export interface DeduceStatPointsResult {
  solvedStatKey: DamageRelevantStatKey;
  // One row per Stat Point value (0-32) whose damage range overlaps the
  // observed one. Damage is monotonic in the solved stat (non-decreasing
  // for the attacker side, non-increasing for the defender side), so this
  // is always a contiguous run, never a scattered subset.
  matchingCandidates: StatPointCandidate[];
  // Convenience summary of matchingCandidates' first/last statPoints, or
  // null if no value in 0-32 produces a damage range overlapping the
  // observation (the described result is inconsistent with everything else
  // passed in - likely a wrong assumption elsewhere, e.g. nature or item).
  matchingRange: { min: number; max: number } | null;
}

function toCombatant(pre: PreStatCombatant, overrideStatKey?: DamageRelevantStatKey, overrideValue?: number): DamageCombatant {
  const allocation: StatAllocation =
    overrideStatKey === undefined ? pre.statAllocation : { ...pre.statAllocation, [overrideStatKey]: overrideValue };
  return {
    types: pre.types,
    ability: pre.ability,
    item: pre.item,
    pokemonId: pre.pokemonId,
    stats: calculateStats(pre.baseStats, allocation, pre.statAlignment),
    statStages: pre.statStages,
    currentHp: pre.currentHp,
    hasSubstitute: pre.hasSubstitute,
    disguiseIntact: pre.disguiseIntact,
    abilityActive: pre.abilityActive,
    allyAbility: pre.allyAbility,
  };
}

export function deduceStatPoints(
  move: Move,
  attacker: PreStatCombatant,
  defender: PreStatCombatant,
  solveForSide: "attacker" | "defender",
  typeChart: TypeChart,
  observed: { minPercent: number; maxPercent: number },
  options: DamageCalculatorOptions = {},
): DeduceStatPointsResult {
  const solvedStatKey: DamageRelevantStatKey =
    move.category === "physical"
      ? solveForSide === "attacker" ? "attack" : "defense"
      : solveForSide === "attacker" ? "specialAttack" : "specialDefense";

  const target = solveForSide === "attacker" ? attacker : defender;
  const otherStatsTotal =
    target.statAllocation.hp +
    target.statAllocation.attack +
    target.statAllocation.defense +
    target.statAllocation.specialAttack +
    target.statAllocation.specialDefense +
    target.statAllocation.speed -
    target.statAllocation[solvedStatKey];

  const matchingCandidates: StatPointCandidate[] = [];
  for (let statPoints = 0; statPoints <= 32; statPoints++) {
    const candidateAttacker = solveForSide === "attacker" ? toCombatant(attacker, solvedStatKey, statPoints) : toCombatant(attacker);
    const candidateDefender = solveForSide === "defender" ? toCombatant(defender, solvedStatKey, statPoints) : toCombatant(defender);

    const damage = calculateDamage(move, candidateAttacker, candidateDefender, typeChart, options);
    if (damage === null) continue; // status move - callers should reject this before calling in, but no candidate can match either way

    const overlaps = damage.minPercent <= observed.maxPercent && damage.maxPercent >= observed.minPercent;
    if (!overlaps) continue;

    const resultingCombatant = solveForSide === "attacker" ? candidateAttacker : candidateDefender;
    matchingCandidates.push({
      statPoints,
      resultingStat: resultingCombatant.stats[solvedStatKey],
      minPercent: damage.minPercent,
      maxPercent: damage.maxPercent,
      exceedsStatPointCap: otherStatsTotal + statPoints > MAX_TOTAL_STAT_POINTS,
    });
  }

  const matchingRange =
    matchingCandidates.length > 0
      ? { min: matchingCandidates[0].statPoints, max: matchingCandidates[matchingCandidates.length - 1].statPoints }
      : null;

  return { solvedStatKey, matchingCandidates, matchingRange };
}
