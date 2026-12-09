import { z } from "zod";
import { SourceProvenanceSchema } from "./provenance.js";

// One ranked choice within a usage category for a Pokemon (e.g. one of its
// top held items) - `percent` is conditional on that Pokemon already being
// on the team ("of teams running this Pokemon, X% gave it this item"), NOT
// an overall team-inclusion rate. The source doesn't publish an overall
// "% of all teams" figure at all (see fetchLadderUsage.ts) - only rank
// order across Pokemon (`LadderUsageEntry.usageRank`) and these
// per-category conditional shares within one Pokemon.
export const LadderUsageShareSchema = z.object({
  id: z.string().min(1),
  percent: z.number().min(0).max(100),
});

export type LadderUsageShare = z.infer<typeof LadderUsageShareSchema>;

// A single observed Stat Point allocation (this project's renamed EVs, see
// StatAllocationSchema) with its own conditional usage share - the one gap
// explicitly left unfilled by the hand-curated tournament snapshot
// (MetaSnapshot), whose sources never published spreads at all.
export const LadderStatPointsShareSchema = z.object({
  percent: z.number().min(0).max(100),
  points: z.object({
    hp: z.number().int().min(0),
    attack: z.number().int().min(0),
    defense: z.number().int().min(0),
    specialAttack: z.number().int().min(0),
    specialDefense: z.number().int().min(0),
    speed: z.number().int().min(0),
  }),
});

export type LadderStatPointsShare = z.infer<typeof LadderStatPointsShareSchema>;

// Keyed by Pokemon (species), not PokemonForm - the source's held-item
// breakdown already shows how often a Pokemon's own Mega Stone was held
// (e.g. usually a minority share alongside several non-stone items), which
// is a more honest signal than forcing every entry into a binary base/Mega
// form split the source data doesn't actually assert.
export const LadderUsageEntrySchema = z.object({
  pokemonId: z.string().min(1),
  // Rank is taken directly from the source's own ordering, not derived
  // from any count stored here - there is no raw battle-count field to
  // derive it from (see fetchLadderUsage.ts).
  usageRank: z.number().int().positive(),
  moveUsage: z.array(LadderUsageShareSchema).min(1),
  itemUsage: z.array(LadderUsageShareSchema).min(1),
  abilityUsage: z.array(LadderUsageShareSchema).min(1),
  statAlignmentUsage: z.array(LadderUsageShareSchema).min(1),
  statPointsUsage: z.array(LadderStatPointsShareSchema).min(1),
  // Ranked, but the source publishes no percentage for this category.
  teammatePokemonIds: z.array(z.string().min(1)),
});

export type LadderUsageEntry = z.infer<typeof LadderUsageEntrySchema>;

export const LadderUsageSnapshotSchema = z.object({
  id: z.string().min(1),
  format: z.string().min(1),
  season: z.string().min(1),
  generatedAt: z.string().date(),
  entries: z.array(LadderUsageEntrySchema).min(1),
  provenance: SourceProvenanceSchema,
});

export type LadderUsageSnapshot = z.infer<typeof LadderUsageSnapshotSchema>;
