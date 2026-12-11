import { ALL_POKEMON_TYPES } from "@pokemon-champions/schemas";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// Matches Champions' own move-list ordering: grouped by type, Normal first.
export const MOVE_TYPE_GROUP_ORDER = ALL_POKEMON_TYPES.map(capitalize);
