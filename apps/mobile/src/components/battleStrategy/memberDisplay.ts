import type { ImageSourcePropType } from "react-native";
import type { PokemonType } from "@pokemon-champions/schemas";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES } from "../../constants/sprites";
import { FORMS_BY_ID } from "../../state/lookups";

export interface MemberDisplay {
  formId: string;
  name: string;
  types: readonly PokemonType[];
  artwork: ImageSourcePropType | undefined;
}

// Shared by every Battle Strategy card (lead pair header, backline
// portraits, archetype representative rows) - resolves a saved team
// member's formId (or an archetype representative's formId) to the same
// name/types/artwork the rest of the app already uses, never fabricating a
// placeholder for an unresolved slot.
export function resolveMemberDisplay(formId: string | null | undefined): MemberDisplay | null {
  if (!formId) return null;
  const form = FORMS_BY_ID[formId];
  if (!form) return null;
  const artwork = MEGA_FORM_ARTWORK_SPRITES[form.id] ?? POKEMON_ARTWORK_SPRITES[form.pokemonId];
  return { formId: form.id, name: form.name, types: form.types, artwork };
}
