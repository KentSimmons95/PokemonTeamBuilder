import {
  ABILITY_FIXTURE,
  ITEM_FIXTURE,
  LEARNSET_FIXTURE,
  MOVE_FIXTURE,
  POKEMON_FORM_FIXTURE,
  REGULATION_ELIGIBILITY_FIXTURE,
  REGULATION_FIXTURE,
  SPECIES_FIXTURE,
  STAT_ALIGNMENT_FIXTURE,
  TYPE_CHART,
} from "@pokemon-champions/data";
import type {
  Ability,
  Item,
  Learnset,
  Move,
  PokemonForm,
  RegulationEligibility,
  Species,
  StatAlignment,
} from "@pokemon-champions/schemas";

function indexBy<T>(records: T[], key: (record: T) => string): Record<string, T> {
  return Object.fromEntries(records.map((record) => [key(record), record]));
}

const indexById = <T extends { id: string }>(records: T[]) => indexBy(records, (r) => r.id);

export const FORMS = POKEMON_FORM_FIXTURE;
export const SPECIES: Species[] = [...SPECIES_FIXTURE].sort((a, b) => a.name.localeCompare(b.name));
export const SPECIES_BY_ID: Record<string, Species> = indexById(SPECIES_FIXTURE);
export const FORMS_BY_ID: Record<string, PokemonForm> = indexById(POKEMON_FORM_FIXTURE);

// Forms for one species, base form(s) first then Mega(s) — lets the editor
// offer a form picker scoped to the species the user already chose, instead
// of the flat 254-entry list used to pick the species itself.
export const FORMS_BY_SPECIES_ID: Record<string, PokemonForm[]> = (() => {
  const grouped: Record<string, PokemonForm[]> = {};
  for (const form of POKEMON_FORM_FIXTURE) {
    (grouped[form.speciesId] ??= []).push(form);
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
