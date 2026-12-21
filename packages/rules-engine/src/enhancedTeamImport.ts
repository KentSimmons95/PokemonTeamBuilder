import {
  EnhancedTeamImportSchema,
  type EnhancedTeamImport,
  type LeadCombination,
  type MemberReference,
  type StrategyContent,
  type TeamMember,
} from "@pokemon-champions/schemas";
import { computeMemberBuildFingerprint } from "./battleStrategyValidation.js";
import { stripJsonCodeFence } from "./teamJsonFormat.js";

export type EnhancedImportResult =
  // No schemaVersion key at all - the caller should fall through to the
  // existing plain-TeamSchema/Showdown-text import paths, unchanged.
  | { kind: "not-enhanced" }
  // schemaVersion present but not 1 - a definite enhanced-import attempt
  // that this app version can't read. Never falls through.
  | { kind: "unsupported-version"; version: unknown }
  // schemaVersion: 1, but the rest failed EnhancedTeamImportSchema -
  // likewise a definite attempt; shows the real validation error instead
  // of silently trying another format.
  | { kind: "invalid"; error: string }
  | { kind: "success"; envelope: EnhancedTeamImport };

// Parses the enhanced-import wire format. Per "provide actionable errors
// for unsupported schema versions and invalid enhanced imports instead of
// silently falling back to another import format": the moment parsed JSON
// has a schemaVersion key at all, this is a definite enhanced-import
// attempt and the caller must not fall through to the plain import paths
// on failure.
export function parseEnhancedTeamImport(text: string): EnhancedImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripJsonCodeFence(text));
  } catch {
    return { kind: "not-enhanced" };
  }

  if (typeof parsed !== "object" || parsed === null || !("schemaVersion" in parsed)) {
    return { kind: "not-enhanced" };
  }

  const version = (parsed as Record<string, unknown>).schemaVersion;
  if (version !== 1) {
    return { kind: "unsupported-version", version };
  }

  const result = EnhancedTeamImportSchema.safeParse(parsed);
  if (!result.success) {
    const issue = result.error.issues[0];
    const error = issue ? `${issue.path.join(".") || "(root)"}: ${issue.message}` : "Enhanced import didn't match the expected schema.";
    return { kind: "invalid", error };
  }

  return { kind: "success", envelope: result.data };
}

export interface FinalizedStrategyContent {
  content: StrategyContent;
  warnings: string[];
}

function withFingerprint(ref: MemberReference, members: TeamMember[]): MemberReference {
  const member = members[ref.memberIndex];
  if (!member) return ref;
  return { ...ref, buildFingerprint: computeMemberBuildFingerprint(member) };
}

// Preserves externally-supplied LeadCombination ids when they're unique;
// regenerates ids that are missing or duplicated (tracked by array
// position, since duplicates can't be told apart by value alone); then
// rewrites every matchups[].recommendedLeadId through the resulting
// old-id -> new-id map so cross-references still resolve. A
// recommendedLeadId that pointed at an id which had to be regenerated
// cannot be reliably resolved (which occurrence did it mean?) - it's
// cleared with a warning rather than guessed.
function assignLeadCombinationIds(
  leadCombinations: LeadCombination[],
  baseId: string,
): { leadCombinations: LeadCombination[]; trustworthyIds: Set<string>; regeneratedOriginalIds: Set<string> } {
  const counts = new Map<string, number>();
  for (const combo of leadCombinations) {
    if (combo.id) counts.set(combo.id, (counts.get(combo.id) ?? 0) + 1);
  }

  const trustworthyIds = new Set<string>();
  const regeneratedOriginalIds = new Set<string>();

  const assigned = leadCombinations.map((combo, index) => {
    const isTrustworthy = !!combo.id && counts.get(combo.id) === 1;
    if (isTrustworthy) {
      trustworthyIds.add(combo.id!);
      return combo;
    }
    if (combo.id) regeneratedOriginalIds.add(combo.id);
    return { ...combo, id: `${baseId}-lead-${index}` };
  });

  return { leadCombinations: assigned, trustworthyIds, regeneratedOriginalIds };
}

function ensureId<T extends { id?: string }>(entry: T, fallbackId: string): T {
  return entry.id ? entry : { ...entry, id: fallbackId };
}

// Fills in every id the external AI left out (or duplicated, for lead
// combinations specifically), remaps lead-id cross-references, and
// captures a buildFingerprint on every MemberReference against the
// now-resolved roster. Produces the StrategyContent that gets persisted
// as part of a BattleStrategyDocument.
export function finalizeStrategyContent(strategy: StrategyContent, members: TeamMember[]): FinalizedStrategyContent {
  const warnings: string[] = [];
  const baseId = `strategy-${Date.now()}`;
  const mapRef = (ref: MemberReference) => withFingerprint(ref, members);

  const { leadCombinations: idAssignedLeads, trustworthyIds, regeneratedOriginalIds } = assignLeadCombinationIds(
    strategy.leadCombinations,
    baseId,
  );

  const leadCombinations = idAssignedLeads.map((combo, index) => ({
    ...combo,
    leadMembers: combo.leadMembers.map(mapRef),
    backlineMembers: combo.backlineMembers.map(mapRef),
    alternativeMembers: combo.alternativeMembers.map(mapRef),
    plannedMegaMember: combo.plannedMegaMember ? mapRef(combo.plannedMegaMember) : combo.plannedMegaMember,
    openingActions: combo.openingActions.map((action) => ({ ...action, member: mapRef(action.member) })),
    contingencies: combo.contingencies.map((c, j) => ensureId(c, `${baseId}-contingency-${index}-${j}`)),
  }));

  const matchups = strategy.matchups.map((matchup, index) => {
    let recommendedLeadId = matchup.recommendedLeadId ?? null;
    if (recommendedLeadId) {
      if (trustworthyIds.has(recommendedLeadId)) {
        // Resolves as-is.
      } else if (regeneratedOriginalIds.has(recommendedLeadId)) {
        warnings.push(
          `Matchup "${matchup.opposingArchetype}" referenced lead id "${recommendedLeadId}", which was missing or duplicated in the import and couldn't be reliably resolved - cleared.`,
        );
        recommendedLeadId = null;
      } else {
        warnings.push(
          `Matchup "${matchup.opposingArchetype}" referenced lead id "${recommendedLeadId}", which doesn't match any imported lead combination - cleared.`,
        );
        recommendedLeadId = null;
      }
    }
    return ensureId(
      {
        ...matchup,
        recommendedLeadId,
        recommendedLeadMembers: matchup.recommendedLeadMembers?.map(mapRef),
        recommendedBacklineMembers: matchup.recommendedBacklineMembers?.map(mapRef),
      },
      `${baseId}-matchup-${index}`,
    );
  });

  const threats = strategy.threats.map((threat, index) =>
    ensureId({ ...threat, defensiveAnswers: threat.defensiveAnswers.map(mapRef) }, `${baseId}-threat-${index}`),
  );

  const memberRoles = strategy.memberRoles.map((role) => ({ ...role, member: mapRef(role.member) }));

  const variations = strategy.variations.map((variation, index) => ensureId(variation, `${baseId}-variation-${index}`));

  return {
    content: { ...strategy, memberRoles, leadCombinations, matchups, threats, variations },
    warnings,
  };
}
