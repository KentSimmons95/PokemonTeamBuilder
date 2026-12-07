import { z } from "zod";
import { SourceProvenanceSchema } from "./provenance.js";

export const RegulationEligibilitySchema = z.object({
  regulationId: z.string().min(1),
  formId: z.string().min(1),
  eligible: z.boolean(),
  reason: z.string().optional(),
  provenance: SourceProvenanceSchema,
});

export type RegulationEligibility = z.infer<typeof RegulationEligibilitySchema>;
