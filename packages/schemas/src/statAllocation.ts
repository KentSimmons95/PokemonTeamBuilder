import { z } from "zod";

// Structural shape only (each stat 0-32). The cross-field "66 total" rule is
// a game-mechanic check, not a type-shape check, so it lives in
// @pokemon-champions/rules-engine's validateStatAllocation instead of here.
export const StatAllocationSchema = z.object({
  hp: z.number().int().min(0).max(32),
  attack: z.number().int().min(0).max(32),
  defense: z.number().int().min(0).max(32),
  specialAttack: z.number().int().min(0).max(32),
  specialDefense: z.number().int().min(0).max(32),
  speed: z.number().int().min(0).max(32),
});

export type StatAllocation = z.infer<typeof StatAllocationSchema>;
