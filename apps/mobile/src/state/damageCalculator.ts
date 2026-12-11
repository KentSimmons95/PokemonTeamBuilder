import {
  calculateDamage,
  calculateStats,
  getDamageRolls,
  type DamageCalculatorOptions,
  type DamageCombatant,
  type DamageRelevantStatKey,
} from "@pokemon-champions/rules-engine";
import type { Move, PokemonForm, StatAllocation } from "@pokemon-champions/schemas";
import { ABILITIES_BY_ID, ITEMS_BY_ID, STAT_ALIGNMENTS_BY_ID, TYPE_CHART } from "./lookups";

export function buildCombatant(
  form: PokemonForm,
  abilityId: string | null,
  statAllocation: StatAllocation,
  statAlignmentId: string | null,
  itemId?: string | null,
  statStages?: Partial<Record<DamageRelevantStatKey, number>>,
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
