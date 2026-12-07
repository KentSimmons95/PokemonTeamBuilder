import { z } from "zod";
import { SourceProvenanceSchema } from "./provenance.js";

export const LearnsetSchema = z.object({
  formId: z.string().min(1),
  moveIds: z.array(z.string().min(1)).min(1),
  provenance: SourceProvenanceSchema,
});

export type Learnset = z.infer<typeof LearnsetSchema>;
