import { z } from "zod";
import { SourceProvenanceSchema } from "./provenance.js";

export const ItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  effectText: z.string().min(1),
  isMegaStone: z.boolean(),
  isBerry: z.boolean(),
  // Which PokemonForm this stone mega-evolves the holder into, if it is one.
  megaFormId: z.string().min(1).nullable(),
  provenance: SourceProvenanceSchema,
});

export type Item = z.infer<typeof ItemSchema>;
