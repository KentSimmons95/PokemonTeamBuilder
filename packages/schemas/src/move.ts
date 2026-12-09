import { z } from "zod";
import { PokemonTypeSchema } from "./pokemonType.js";
import { SourceProvenanceSchema } from "./provenance.js";

export const MoveCategorySchema = z.enum(["physical", "special", "status"]);

export const MoveSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: PokemonTypeSchema,
  category: MoveCategorySchema,
  power: z.number().int().nonnegative().nullable(),
  accuracy: z.number().int().min(1).max(100).nullable(),
  pp: z.number().int().positive(),
  effectText: z.string().min(1),
  // Whether the move makes physical contact with its target - independent
  // of category (a handful of Special moves make contact; a larger set of
  // Physical ones don't, e.g. Earthquake). Drives Tough Claws and similar
  // contact-only mechanics.
  makesContact: z.boolean(),
  provenance: SourceProvenanceSchema,
});

export type Move = z.infer<typeof MoveSchema>;
export type MoveCategory = z.infer<typeof MoveCategorySchema>;
