import { z } from "zod";
import { SourceProvenanceSchema } from "./provenance.js";

// One observed build for a PokemonForm, pulled from a specific sampled
// team rather than averaged/invented - `seenIn` names which sampled
// team(s) it came from so a build backed by one team reads differently
// from one repeated across several. EV spreads are deliberately absent:
// no sampled source published them (see CURRENT_META_SNAPSHOT_SOURCE in
// packages/data), and this project doesn't fabricate game data it can't
// verify - add the field only once a source actually provides it.
export const MetaSnapshotBuildSchema = z.object({
  itemId: z.string().min(1),
  abilityId: z.string().min(1),
  statAlignmentId: z.string().min(1),
  moveIds: z.array(z.string().min(1)).length(4),
  seenIn: z.array(z.string().min(1)).min(1),
});

export type MetaSnapshotBuild = z.infer<typeof MetaSnapshotBuildSchema>;

// Usage rank is deliberately not stored here - it's `sampleAppearances`
// order, derived at render time so it can't drift from the data it's
// computed from.
export const MetaSnapshotEntrySchema = z.object({
  pokemonFormId: z.string().min(1),
  sampleAppearances: z.number().int().nonnegative(),
  builds: z.array(MetaSnapshotBuildSchema).min(1),
});

export type MetaSnapshotEntry = z.infer<typeof MetaSnapshotEntrySchema>;

export const MetaSnapshotSchema = z.object({
  id: z.string().min(1),
  format: z.string().min(1),
  sampleSize: z.number().int().positive(),
  generatedAt: z.string().date(),
  entries: z.array(MetaSnapshotEntrySchema).min(1),
  provenance: SourceProvenanceSchema,
});

export type MetaSnapshot = z.infer<typeof MetaSnapshotSchema>;
