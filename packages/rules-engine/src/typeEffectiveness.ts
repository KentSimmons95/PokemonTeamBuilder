import type { Ability, PokemonType } from "@pokemon-champions/schemas";

export type TypeChart = Record<PokemonType, Record<PokemonType, number>>;

// `defenderAbility` only applies the one mechanic modeled on AbilityEffect
// so far (full damage immunity to one type, e.g. Levitate/Flash Fire) and
// overrides the chart multiplier entirely, matching how those abilities
// work in-game. Most abilities aren't modeled yet (empty `effects`), so
// this still falls back to the raw chart for everything else - see
// ARCHITECTURE.md for the scope note.
export function getEffectiveness(
  attackingType: PokemonType,
  defendingTypes: readonly PokemonType[],
  chart: TypeChart,
  defenderAbility?: Ability,
): number {
  const isImmune = defenderAbility?.effects.some(
    (effect) => effect.kind === "type-immunity" && effect.type === attackingType,
  );
  if (isImmune) return 0;
  return defendingTypes.reduce((multiplier, defendingType) => multiplier * chart[attackingType][defendingType], 1);
}
