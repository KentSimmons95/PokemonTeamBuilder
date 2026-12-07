import type { PokemonType } from "@pokemon-champions/schemas";

export type TypeChart = Record<PokemonType, Record<PokemonType, number>>;

// Ability/item-based modifiers (Levitate, Flash Fire, etc.) are deliberately
// not applied here - no ability-effect data model exists yet. This is the
// raw chart only; see ARCHITECTURE.md for the scope note.
export function getEffectiveness(
  attackingType: PokemonType,
  defendingTypes: readonly PokemonType[],
  chart: TypeChart,
): number {
  return defendingTypes.reduce((multiplier, defendingType) => multiplier * chart[attackingType][defendingType], 1);
}
