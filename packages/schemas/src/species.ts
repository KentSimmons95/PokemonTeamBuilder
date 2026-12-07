import { z } from "zod";
import { SourceProvenanceSchema } from "./provenance.js";

// A species groups its forms (base + any Mega forms) under one dex entry.
// Per-form typing/stats/abilities live on PokemonForm, not here, because
// Mega forms can differ from their base form in all three.
export const SpeciesSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  dexNumber: z.number().int().positive(),
  provenance: SourceProvenanceSchema,
});

export type Species = z.infer<typeof SpeciesSchema>;
