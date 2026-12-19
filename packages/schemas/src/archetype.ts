import { z } from "zod";

// A single representative build for an archetype - always a specific form +
// example ability/item/moves, never a bare species id, since "a Pokémon can
// fit multiple archetypes depending on its build" (e.g. Ninetales can be a
// Sun-setter or a Choice-Scarf revenge killer; this schema only ever claims
// the former for a specific, named build). `source` distinguishes a build
// pulled straight from CURRENT_META_SNAPSHOT (packages/data/src/fixtures/
// metaSnapshot.ts - real, placement-attributed tournament data) from one
// hand-curated from general competitive knowledge because no sampled team
// covered that role - `sourceDetail` names the specific snapshot entry
// (e.g. "metaSnapshot: pelipper-base, Beans VGC! #7 M-D (1st)") or the
// curation rationale, so the UI can show its own caveat per representative
// rather than one blanket disclaimer for the whole archetype.
export const ArchetypeRepresentativeSchema = z.object({
  formId: z.string().min(1),
  role: z.string().min(1),
  exampleAbilityId: z.string().min(1).nullable(),
  exampleItemId: z.string().min(1).nullable(),
  exampleMoveIds: z.array(z.string().min(1)).max(4),
  source: z.enum(["verified-usage", "curated"]),
  sourceDetail: z.string().min(1),
});

export type ArchetypeRepresentative = z.infer<typeof ArchetypeRepresentativeSchema>;

export const ArchetypeDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  shortDescription: z.string().min(1),
  commonRoles: z.array(z.string().min(1)).min(1),
  typicalObjectives: z.array(z.string().min(1)).min(1),
  potentialWeaknesses: z.array(z.string().min(1)).min(1),
  representatives: z.array(ArchetypeRepresentativeSchema).min(1),
});

export type ArchetypeDefinition = z.infer<typeof ArchetypeDefinitionSchema>;
