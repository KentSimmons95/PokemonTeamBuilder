import { z } from "zod";
import { BaseStatsSchema } from "./baseStats.js";
import { PokemonTypeSchema } from "./pokemonType.js";
import { SourceProvenanceSchema } from "./provenance.js";

export const PokemonFormSchema = z.object({
  id: z.string().min(1),
  speciesId: z.string().min(1),
  name: z.string().min(1),
  isMega: z.boolean(),
  // Which base form this Mega form evolves from; null for base forms.
  baseFormId: z.string().min(1).nullable(),
  types: z.tuple([PokemonTypeSchema]).or(
    z.tuple([PokemonTypeSchema, PokemonTypeSchema]),
  ),
  baseStats: BaseStatsSchema,
  abilityIds: z.array(z.string().min(1)).min(1),
  provenance: SourceProvenanceSchema,
});

export type PokemonForm = z.infer<typeof PokemonFormSchema>;
