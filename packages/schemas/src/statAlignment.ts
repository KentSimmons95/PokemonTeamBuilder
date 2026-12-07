import { z } from "zod";
import { BoostableStatKeySchema } from "./statKey.js";

/**
 * Champions renamed Natures to "Stat Alignments" but kept the mechanic:
 * +10% to one stat, -10% to a different stat, or neutral (no change).
 * Source: see packages/data provenance for the confirming references.
 */
export const StatAlignmentSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    increasedStat: BoostableStatKeySchema.nullable(),
    decreasedStat: BoostableStatKeySchema.nullable(),
  })
  .refine(
    (alignment) =>
      (alignment.increasedStat === null && alignment.decreasedStat === null) ||
      (alignment.increasedStat !== null &&
        alignment.decreasedStat !== null &&
        alignment.increasedStat !== alignment.decreasedStat),
    {
      message:
        "A stat alignment is either fully neutral (both null) or boosts and reduces two different stats",
    },
  );

export type StatAlignment = z.infer<typeof StatAlignmentSchema>;
