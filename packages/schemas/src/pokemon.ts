import { z } from "zod";
import { SourceProvenanceSchema } from "./provenance.js";

// A Pokemon groups its forms (base + any Mega forms) under one dex entry.
// Per-form typing/stats/abilities live on PokemonForm, not here, because
// Mega forms can differ from their base form in all three.
export const PokemonSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  dexNumber: z.number().int().positive(),
  provenance: SourceProvenanceSchema,
});

export type Pokemon = z.infer<typeof PokemonSchema>;
