import { z } from "zod";

/**
 * Attached to any record sourced from external game data so we can always
 * answer "where did this come from, when, and are we sure it's right" —
 * required by the brief's data-model section and its "never fabricate,
 * say so if unknown" principle.
 */
export const SourceProvenanceSchema = z.object({
  sourceUrl: z.string().url(),
  retrievedAt: z.string().date(),
  effectiveVersion: z.string().min(1),
  verified: z.boolean(),
  notes: z.string().optional(),
});

export type SourceProvenance = z.infer<typeof SourceProvenanceSchema>;
