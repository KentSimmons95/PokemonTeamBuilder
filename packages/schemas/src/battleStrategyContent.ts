import { z } from "zod";

// A strategy's claim about which roster slot it means - a roster index, not
// a stable id, per this project's own precedent (ProposedTeamEditSchema's
// memberIndex) since nothing in the app reorders members today.
// expectedPokemonName lets validation catch a stale/wrong reference (the
// slot's actual Pokemon no longer matches what the strategy was written
// for) rather than silently trusting the index alone. buildFingerprint is
// never supplied by an external AI - the import/edit pipeline always fills
// it in for exactly this one reference (never a document-wide map) so that
// reviewing/editing one entry can never silently clear a staleness flag on
// an unrelated entry that happens to reference the same roster slot.
export const MemberReferenceSchema = z.object({
  memberIndex: z.number().int().min(0),
  expectedPokemonName: z.string().min(1),
  buildFingerprint: z.string().min(1).optional(),
});

export type MemberReference = z.infer<typeof MemberReferenceSchema>;

export const MemberRoleSchema = z.object({
  member: MemberReferenceSchema,
  role: z.string().min(1),
});

export type MemberRole = z.infer<typeof MemberRoleSchema>;

export const OpeningActionSchema = z.object({
  member: MemberReferenceSchema,
  action: z.string().min(1),
  // A structured, checkable move reference (validated against the
  // member's actual equipped moveIds) - optional because not every opening
  // action is a move (e.g. "switch to backline", "Mega Evolve").
  moveName: z.string().min(1).optional(),
});

export type OpeningAction = z.infer<typeof OpeningActionSchema>;

export const ContingencyPlanSchema = z.object({
  id: z.string().min(1).optional(),
  trigger: z.string().min(1),
  plan: z.string().min(1),
});

export type ContingencyPlan = z.infer<typeof ContingencyPlanSchema>;

// A complete declaration of which Pokemon this plan brings into a battle
// (leadMembers + backlineMembers together must match the selected
// regulation's bringCount/battleFormat-derived counts - see
// getBroughtCounts in rules-engine's battleStrategyValidation.ts; the zod
// shape here is deliberately loose, matching this codebase's existing
// split between schema-shape and cross-field/regulation-dependent rules,
// e.g. statAllocation.ts). alternativeMembers is a separate, explicitly
// NOT-brought pool ("if you'd rather flex X instead") - never counted
// toward the brought set and never a valid contingency target.
export const LeadCombinationSchema = z.object({
  id: z.string().min(1).optional(),
  isPrimary: z.boolean(),
  leadMembers: z.array(MemberReferenceSchema).min(1),
  backlineMembers: z.array(MemberReferenceSchema).min(1),
  // Must be one of leadMembers/backlineMembers above, not a 5th slot -
  // validated, not structurally enforced here.
  plannedMegaMember: MemberReferenceSchema.nullable().optional(),
  alternativeMembers: z.array(MemberReferenceSchema).default([]),
  strategyCategory: z.string().min(1),
  synergyExplanation: z.string().min(1),
  openingPlan: z.string().min(1),
  openingActions: z.array(OpeningActionSchema).default([]),
  alternativeActions: z.array(z.string()).default([]),
  useWhen: z.string().optional(),
  avoidWhen: z.string().optional(),
  // Optional pre-written concise text for a compact card display - never
  // required, and absent on any document saved before this field existed
  // (backward compatible, no migration: an old document just renders its
  // UI-derived fallback instead, e.g. humanizeSlug(strategyCategory) for a
  // missing title). Keep these genuinely short - they're meant for a
  // collapsed card, not a second copy of the full explanation.
  title: z.string().min(1).optional(),
  shortSummary: z.string().min(1).optional(),
  openingSummary: z.string().min(1).optional(),
  goodAgainst: z.array(z.string().min(1)).default([]),
  cautionAgainst: z.array(z.string().min(1)).default([]),
  // Contingencies only make sense relative to THIS plan's already-locked
  // brought set (you can't switch in a benched Pokemon mid-battle) - kept
  // nested here rather than top-level, and validated to reference only
  // this same plan's leadMembers/backlineMembers.
  contingencies: z.array(ContingencyPlanSchema).default([]),
});

export type LeadCombination = z.infer<typeof LeadCombinationSchema>;

export const MatchupStrategySchema = z.object({
  id: z.string().min(1).optional(),
  opposingArchetype: z.string().min(1),
  // Links to a LeadCombination.id (resolved/remapped at import time - see
  // the Lead-ID preserve/remap pass). Mutually complementary with the
  // bespoke fields below, not mutually exclusive by schema.
  recommendedLeadId: z.string().min(1).nullable().optional(),
  recommendedLeadMembers: z.array(MemberReferenceSchema).optional(),
  recommendedBacklineMembers: z.array(MemberReferenceSchema).optional(),
  relevantThreats: z.array(z.string()).default([]),
  tacticalAdjustments: z.string().min(1),
  winCondition: z.string().min(1),
  alternativeApproach: z.string().optional(),
});

export type MatchupStrategy = z.infer<typeof MatchupStrategySchema>;

// Threats are team-wide, Team-Preview-stage advice ("which 4 of 6 do we
// even bring against this") - unlike LeadCombination.contingencies,
// defensiveAnswers may reference ANY roster member, not just ones already
// committed to a specific brought set.
export const ThreatEntrySchema = z.object({
  id: z.string().min(1).optional(),
  description: z.string().min(1),
  defensiveAnswers: z.array(MemberReferenceSchema).default([]),
  notes: z.string().optional(),
});

export type ThreatEntry = z.infer<typeof ThreatEntrySchema>;

// Explicit discriminated shape instead of one ambiguous "alternate build"
// blob, per "distinguish full alternative teams from partial team-member
// changes": a full-team variation is a complete, independently-importable
// Showdown block (same rosterSize as the parent team); a partial-change
// variation swaps specific roster slots rather than the whole team.
// IMPORTANT: each changes[].showdownText must still be a COMPLETE
// single-Pokemon Showdown block (species/item/ability/EVs/nature/all
// moves) for that slot's new build - it's parsed the same way a full team
// export is, one Pokemon at a time, and replaces the slot entirely. An
// abbreviated block naming only the one thing that changed (e.g. just a
// swapped move) will silently wipe that slot's EVs/nature/other moves
// when applied - there is no diff/patch semantics here, despite "partial"
// referring to the team level (which slots change), not the per-Pokemon
// block's own content.
export const TeamVariationSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("full-team"),
    id: z.string().min(1).optional(),
    name: z.string().min(1),
    description: z.string().min(1),
    showdownText: z.string().min(1),
  }),
  z.object({
    kind: z.literal("partial-change"),
    id: z.string().min(1).optional(),
    name: z.string().min(1),
    description: z.string().min(1),
    changes: z
      .array(
        z.object({
          memberIndex: z.number().int().min(0),
          showdownText: z.string().min(1),
        }),
      )
      .min(1),
  }),
]);

export type TeamVariation = z.infer<typeof TeamVariationSchema>;

export const StrategyContentSchema = z.object({
  description: z.string().optional(),
  playstyle: z.string().optional(),
  primaryWinCondition: z.string().min(1),
  secondaryWinCondition: z.string().optional(),
  memberRoles: z.array(MemberRoleSchema).default([]),
  leadCombinations: z.array(LeadCombinationSchema).default([]),
  matchups: z.array(MatchupStrategySchema).default([]),
  threats: z.array(ThreatEntrySchema).default([]),
  variations: z.array(TeamVariationSchema).default([]),
});

export type StrategyContent = z.infer<typeof StrategyContentSchema>;
