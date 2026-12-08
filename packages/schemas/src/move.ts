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
  provenance: SourceProvenanceSchema,
});

export type Move = z.infer<typeof MoveSchema>;
export type MoveCategory = z.infer<typeof MoveCategorySchema>;
