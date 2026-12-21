import {
  ABILITY_FIXTURE,
  ARCHETYPE_FIXTURE,
  CURRENT_LADDER_USAGE_SNAPSHOT,
  CURRENT_META_SNAPSHOT,
  ITEM_FIXTURE,
  LEARNSET_FIXTURE,
  MOVE_FIXTURE,
  POKEMON_FIXTURE,
  POKEMON_FORM_FIXTURE,
  REGULATION_ELIGIBILITY_FIXTURE,
  REGULATION_FIXTURE,
  STAT_ALIGNMENT_FIXTURE,
  TYPE_CHART,
} from "@pokemon-champions/data";
import type {
  Ability,
  Item,
  Learnset,
  Move,
  Pokemon,
  PokemonForm,
  PokemonType,
  RegulationEligibility,
  StatAlignment,
} from "@pokemon-champions/schemas";
import type { TeamTextFixtures } from "@pokemon-champions/rules-engine";

function indexBy<T>(records: T[], key: (record: T) => string): Record<string, T> {
  return Object.fromEntries(records.map((record) => [key(record), record]));
}

const indexById = <T extends { id: string }>(records: T[]) => indexBy(records, (r) => r.id);

export const FORMS = POKEMON_FORM_FIXTURE;
export const POKEMON: Pokemon[] = [...POKEMON_FIXTURE].sort((a, b) => a.name.localeCompare(b.name));
export const POKEMON_BY_ID: Record<string, Pokemon> = indexById(POKEMON_FIXTURE);
export const FORMS_BY_ID: Record<string, PokemonForm> = indexById(POKEMON_FORM_FIXTURE);

// Forms for one Pokemon, base form(s) first then Mega(s) — lets the editor
// offer a form picker scoped to the Pokemon the user already chose, instead
// of the flat 254-entry list used to pick the Pokemon itself.
export const FORMS_BY_POKEMON_ID: Record<string, PokemonForm[]> = (() => {
  const grouped: Record<string, PokemonForm[]> = {};
  for (const form of POKEMON_FORM_FIXTURE) {
    (grouped[form.pokemonId] ??= []).push(form);
  }
  for (const forms of Object.values(grouped)) {
    forms.sort((a, b) => Number(a.isMega) - Number(b.isMega));
  }
  return grouped;
})();
export const ABILITIES_BY_ID: Record<string, Ability> = indexById(ABILITY_FIXTURE);
export const ITEMS_BY_ID: Record<string, Item> = indexById(ITEM_FIXTURE);
export const MOVES_BY_ID: Record<string, Move> = indexById(MOVE_FIXTURE);
export const STAT_ALIGNMENTS_BY_ID: Record<string, StatAlignment> = indexById(STAT_ALIGNMENT_FIXTURE);
export const ABILITIES = ABILITY_FIXTURE;
export const ITEMS = ITEM_FIXTURE;
export const MOVES = MOVE_FIXTURE;
export const STAT_ALIGNMENTS = STAT_ALIGNMENT_FIXTURE;

// Only one regulation exists in the fixture; this app has nowhere else to
// pick a regulation yet, so it's used as the sole default.
export const DEFAULT_REGULATION = REGULATION_FIXTURE[0];

export { TYPE_CHART };

export const ELIGIBILITY_BY_FORM_ID: Record<string, RegulationEligibility> = indexBy(
  REGULATION_ELIGIBILITY_FIXTURE,
  (entry) => entry.formId,
);

export const LEARNSETS_BY_FORM_ID: Record<string, Learnset> = indexBy(
  LEARNSET_FIXTURE,
  (entry) => entry.formId,
);

export { CURRENT_META_SNAPSHOT, CURRENT_LADDER_USAGE_SNAPSHOT };

export const ARCHETYPES = ARCHETYPE_FIXTURE;

// Shared by every screen that calls parseShowdownTeamText (Import Team,
// Opponent Scout, Battle Strategy's variation-apply actions) - a single
// source of truth rather than each screen re-assembling the same 5 fields.
export const TEAM_TEXT_FIXTURES: TeamTextFixtures = {
  forms: FORMS,
  abilities: ABILITIES,
  items: ITEMS,
  moves: MOVES,
  statAlignments: STAT_ALIGNMENTS,
};

export interface PokemonOrFormDisplay {
  name: string;
  types: readonly PokemonType[];
  iconId: string;
}

// Tournament usage data (unlike ladder/meta) keys some entries by a plain
// Pokemon id and others by a Mega PokemonForm id (see
// tournamentUsageLive.ts's name mapper) - this resolves either shape to
// what a list/detail row needs to render (name, types, sprite lookup id).
export function resolvePokemonOrFormDisplay(pokemonOrFormId: string): PokemonOrFormDisplay | null {
  const form = FORMS_BY_ID[pokemonOrFormId];
  if (form) {
    const species = POKEMON_BY_ID[form.pokemonId];
    return species ? { name: form.name, types: form.types, iconId: species.id } : null;
  }
  const species = POKEMON_BY_ID[pokemonOrFormId];
  if (!species) return null;
  const baseForm = FORMS_BY_POKEMON_ID[species.id]?.[0];
  return baseForm ? { name: species.name, types: baseForm.types, iconId: species.id } : null;
}
