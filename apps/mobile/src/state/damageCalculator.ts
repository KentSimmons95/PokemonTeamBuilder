import {
  calculateDamage,
  calculateStats,
  getDamageExplanation,
  getDamageRolls,
  type DamageCalculatorOptions,
  type DamageCombatant,
  type DamageRelevantStatKey,
} from "@pokemon-champions/rules-engine";
import type { Move, PokemonForm, StatAllocation } from "@pokemon-champions/schemas";
import { ABILITIES_BY_ID, ITEMS_BY_ID, STAT_ALIGNMENTS_BY_ID, TYPE_CHART } from "./lookups";

// Battle-state fields the Calculator UI collects per-combatant beyond
// ability/item/stats/stages (Phase 4/5 of the Champions-engine
// integration) - a thin, named slice of DamageCombatant rather than
// `Partial<DamageCombatant>` so callers can't accidentally pass
// types/stats/etc. through this side channel.
export interface CombatantBattleState {
  currentHp?: number;
  hasSubstitute?: boolean;
  disguiseIntact?: boolean;
  abilityActive?: boolean;
  allyAbility?: DamageCombatant["allyAbility"];
}

export function buildCombatant(
  form: PokemonForm,
  abilityId: string | null,
  statAllocation: StatAllocation,
  statAlignmentId: string | null,
  itemId?: string | null,
  statStages?: Partial<Record<DamageRelevantStatKey, number>>,
  battleState?: CombatantBattleState,
): DamageCombatant | null {
  const alignment = statAlignmentId ? STAT_ALIGNMENTS_BY_ID[statAlignmentId] : undefined;
  if (!alignment) return null;
  return {
    types: form.types,
    ability: abilityId ? ABILITIES_BY_ID[abilityId] : undefined,
    item: itemId ? ITEMS_BY_ID[itemId] : undefined,
    pokemonId: form.pokemonId,
    stats: calculateStats(form.baseStats, statAllocation, alignment),
    statStages,
    ...battleState,
  };
}

export function getDamage(
  move: Move,
  attacker: DamageCombatant,
  defender: DamageCombatant,
  options?: DamageCalculatorOptions,
) {
  return calculateDamage(move, attacker, defender, TYPE_CHART, options);
}

export function getRolls(
  move: Move,
  attacker: DamageCombatant,
  defender: DamageCombatant,
  options?: DamageCalculatorOptions,
) {
  return getDamageRolls(move, attacker, defender, TYPE_CHART, options);
}

export function getExplanation(
  move: Move,
  attacker: DamageCombatant,
  defender: DamageCombatant,
  options?: DamageCalculatorOptions,
) {
  return getDamageExplanation(move, attacker, defender, TYPE_CHART, options);
}

// Converts a Calculator UI "Current HP" percent preset (see
// CombatantBattleStateControls.tsx's HP_PERCENT_OPTIONS) into an absolute
// currentHp against an already-built combatant's own computed max HP.
// Applied as a post-processing step (not a buildCombatant parameter)
// because the percent needs the combatant's final stats.hp, which
// buildCombatant only knows once it's finished constructing the object.
export function applyHpPercent(combatant: DamageCombatant, percent: number): DamageCombatant {
  return { ...combatant, currentHp: Math.max(1, Math.round((combatant.stats.hp * percent) / 100)) };
}
