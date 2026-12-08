import type { Ability, PokemonType } from "@pokemon-champions/schemas";

export type TypeChart = Record<PokemonType, Record<PokemonType, number>>;

// `defenderAbility` applies every defensive, type-chart-relevant mechanic
// modeled on AbilityEffect so far: full immunity (overrides the chart
// result entirely, e.g. Levitate/Volt Absorb), a flat resistance/weakness
// multiplier against one attacking type (e.g. Thick Fat halving Fire/Ice,
// Dry Skin's extra Fire weakness), and a flat multiplier applied only when
// the raw matchup is already super-effective (Filter/Solid Rock).
// `attackerAbility` applies the one attacker-side mechanic modeled so far:
// Scrappy-style bypassing of the raw chart's own 0x immunity entries (not
// an ability-granted one - see AbilityEffectSchema). Most abilities aren't
// modeled yet (empty `effects`), so this still falls back to the raw chart
// for everything else - see ARCHITECTURE.md for the scope note.
export function getEffectiveness(
  attackingType: PokemonType,
  defendingTypes: readonly PokemonType[],
  chart: TypeChart,
  defenderAbility?: Ability,
  attackerAbility?: Ability,
): number {
  const effects = defenderAbility?.effects ?? [];

  const isImmune = effects.some((effect) => effect.kind === "type-immunity" && effect.type === attackingType);
  if (isImmune) return 0;

  const bypassesChartImmunity = (attackerAbility?.effects ?? []).some(
    (effect) => effect.kind === "ignore-type-immunity" && effect.attackingTypes.includes(attackingType),
  );

  let multiplier = defendingTypes.reduce((m, defendingType) => {
    const raw = chart[attackingType][defendingType];
    return m * (raw === 0 && bypassesChartImmunity ? 1 : raw);
  }, 1);

  for (const effect of effects) {
    if (
      (effect.kind === "type-resistance" || effect.kind === "type-weakness-multiplier") &&
      effect.type === attackingType
    ) {
      multiplier *= effect.multiplier;
    }
  }

  if (multiplier >= 2) {
    const resistSuperEffective = effects.find((effect) => effect.kind === "resist-super-effective");
    if (resistSuperEffective) multiplier *= resistSuperEffective.multiplier;
  }

  return multiplier;
}
