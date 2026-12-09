import { z } from "zod";
import { LadderUsageShareSchema } from "./ladderUsageSnapshot.js";
import { SourceProvenanceSchema } from "./provenance.js";

// A real, named team as actually submitted by a tournament entrant -
// unlike LadderUsageEntry/the per-category shares below (which are
// cross-team aggregates), this is one specific player's roster. Pokemon
// this project's dex can't map 1:1 (regional/gender-form variants) are
// simply omitted from `pokemonIds`, so a team may have fewer than 6
// entries rather than being dropped outright - see
// tournamentUsageLive.ts.
export const TournamentTeamSchema = z.object({
  player: z.string().min(1),
  record: z.string().nullable(),
  pokemonIds: z.array(z.string().min(1)),
});

export type TournamentTeam = z.infer<typeof TournamentTeamSchema>;

// Per-Pokemon aggregate for this one tournament. `usagePercent` is a REAL
// overall team-inclusion rate ("X% of all published teams in this
// tournament ran this Pokemon") - deliberately a different meaning from
// LadderUsageEntry's per-category percentages, which are conditional on
// the Pokemon already being on the team. This source has no nature/Stat
// Point-spread data at all (unlike the ladder source) - there is no
// field for either here, rather than a guessed one.
export const TournamentPokemonEntrySchema = z.object({
  pokemonId: z.string().min(1),
  usageRank: z.number().int().positive(),
  usagePercent: z.number().min(0).max(100),
  moveUsage: z.array(LadderUsageShareSchema),
  itemUsage: z.array(LadderUsageShareSchema),
  abilityUsage: z.array(LadderUsageShareSchema),
  // Unlike the ladder source, this one DOES publish a percentage for
  // teammates.
  teammateUsage: z.array(LadderUsageShareSchema),
});

export type TournamentPokemonEntry = z.infer<typeof TournamentPokemonEntrySchema>;

export const TournamentUsageSnapshotSchema = z.object({
  id: z.string().min(1),
  tournamentName: z.string().min(1),
  source: z.string().min(1),
  date: z.string().nullable(),
  playerCount: z.number().int().positive(),
  publishedTeamCount: z.number().int().nonnegative(),
  generatedAt: z.string().date(),
  provenance: SourceProvenanceSchema,
  entries: z.array(TournamentPokemonEntrySchema).min(1),
  publishedTeams: z.array(TournamentTeamSchema),
});

export type TournamentUsageSnapshot = z.infer<typeof TournamentUsageSnapshotSchema>;
