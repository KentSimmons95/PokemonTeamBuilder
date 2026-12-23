import type { Item } from "@pokemon-champions/schemas";

// Light Ball and similar: an item's effects only apply while the holder is
// the one specific PokemonForm.pokemonId it names (null means
// unrestricted). Combatants built without a pokemonId simply never
// qualify for a species-gated item. Shared by damageCalculator.ts (the
// legacy immunity/type-effectiveness pre-check) and championsEngine.ts (the
// vendored engine's own species-gating for Light Ball keys off its bundled
// species *name*, e.g. "Pikachu", which doesn't match our lowercase-kebab
// pokemonId convention - so the adapter resolves "is this item actually
// active" itself via this logic rather than relying on the vendored
// engine's own name matching).
export function activeItem(item: Item | undefined, pokemonId: string | undefined): Item | undefined {
  if (!item || item.requiresPokemonId === null) return item;
  return item.requiresPokemonId === pokemonId ? item : undefined;
}
