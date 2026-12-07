import { z } from "zod";
import { PokemonTypeSchema } from "./pokemonType.js";
import { SourceProvenanceSchema } from "./provenance.js";

// Only the mechanic needed so far - full-damage immunity to one attacking
// type (e.g. Levitate/Ground, Flash Fire/Fire). Other mechanics (stat-stage
// changes, weather, redirection, ...) aren't modeled; add variants here only
// once a concrete ability needs them, verified against a primary/corroborated
// source the same way as the rest of this ability's data.
export const AbilityEffectSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("type-immunity"), type: PokemonTypeSchema }),
]);

export type AbilityEffect = z.infer<typeof AbilityEffectSchema>;

export const AbilitySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  // Empty means "no type-chart-relevant effect modeled yet", not "verified
  // to have no effect" - most seeded abilities (e.g. Intimidate, Prankster)
  // simply aren't modeled yet because the Analysis screen doesn't need them.
  effects: z.array(AbilityEffectSchema).default([]),
  provenance: SourceProvenanceSchema,
});

export type Ability = z.infer<typeof AbilitySchema>;
