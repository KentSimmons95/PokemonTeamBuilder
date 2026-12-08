import { z } from "zod";
import { PokemonTypeSchema } from "./pokemonType.js";
import { SourceProvenanceSchema } from "./provenance.js";

// Only the mechanics needed so far - all defensive, type-chart-relevant
// modifiers (full immunity, a flat resistance/weakness multiplier against
// one attacking type, or a flat multiplier applied only when the raw
// matchup is already super-effective, e.g. Filter/Solid Rock). Everything
// else (stat-stage changes, weather, redirection, attacker-side overrides
// like Scrappy, ...) isn't modeled; add variants here only once a concrete
// ability needs them, verified against a primary/corroborated source the
// same way as the rest of this ability's data.
export const AbilityEffectSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("type-immunity"), type: PokemonTypeSchema }),
  z.object({ kind: z.literal("type-resistance"), type: PokemonTypeSchema, multiplier: z.number().positive().lt(1) }),
  z.object({ kind: z.literal("type-weakness-multiplier"), type: PokemonTypeSchema, multiplier: z.number().gt(1) }),
  z.object({ kind: z.literal("resist-super-effective"), multiplier: z.number().positive().lt(1) }),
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
