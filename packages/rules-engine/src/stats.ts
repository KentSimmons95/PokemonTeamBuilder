import type { BaseStats, StatAlignment, StatAllocation, StatKey } from "@pokemon-champions/schemas";

// Champions mechanics (confirmed): every Pokemon is fixed at Level 50 with
// perfect (31) IVs in every stat - there is no EV/IV grinding, only the
// Stat Points allocation. See packages/data's STAT_FORMULA_SOURCE for the
// source of this formula and the 31-IV/level-50 facts.
const LEVEL = 50;
const IV = 31;

export type ComputedStats = BaseStats;

function alignmentMultiplier(statKey: StatKey, alignment: StatAlignment): number {
  if (alignment.increasedStat === statKey) return 1.1;
  if (alignment.decreasedStat === statKey) return 0.9;
  return 1.0;
}

export function calculateStat(
  baseStat: number,
  statPoints: number,
  statKey: StatKey,
  alignment: StatAlignment,
): number {
  const core = Math.floor(((2 * baseStat + IV) * LEVEL) / 100);
  if (statKey === "hp") {
    return core + LEVEL + 10 + statPoints;
  }
  return Math.floor((core + 5 + statPoints) * alignmentMultiplier(statKey, alignment));
}

export function calculateStats(
  baseStats: BaseStats,
  allocation: StatAllocation,
  alignment: StatAlignment,
): ComputedStats {
  return {
    hp: calculateStat(baseStats.hp, allocation.hp, "hp", alignment),
    attack: calculateStat(baseStats.attack, allocation.attack, "attack", alignment),
    defense: calculateStat(baseStats.defense, allocation.defense, "defense", alignment),
    specialAttack: calculateStat(
      baseStats.specialAttack,
      allocation.specialAttack,
      "specialAttack",
      alignment,
    ),
    specialDefense: calculateStat(
      baseStats.specialDefense,
      allocation.specialDefense,
      "specialDefense",
      alignment,
    ),
    speed: calculateStat(baseStats.speed, allocation.speed, "speed", alignment),
  };
}
