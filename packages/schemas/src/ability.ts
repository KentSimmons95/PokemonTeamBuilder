import { z } from "zod";
import { SourceProvenanceSchema } from "./provenance.js";

export const AbilitySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  provenance: SourceProvenanceSchema,
});

export type Ability = z.infer<typeof AbilitySchema>;
