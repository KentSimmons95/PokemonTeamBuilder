import { z } from "zod";

export const StatKeySchema = z.enum([
  "hp",
  "attack",
  "defense",
  "specialAttack",
  "specialDefense",
  "speed",
]);
export type StatKey = z.infer<typeof StatKeySchema>;

// Stat Alignments (Champions' renamed Natures) only ever boost/reduce one of
// these five — HP has never been nature-affected in any generation.
export const BoostableStatKeySchema = StatKeySchema.exclude(["hp"]);
export type BoostableStatKey = z.infer<typeof BoostableStatKeySchema>;
