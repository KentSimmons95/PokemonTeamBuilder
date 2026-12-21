import type {
  ArchetypeDefinition,
  LeadCombination,
  MemberReference,
  Regulation,
  StrategyContent,
  TeamMember,
  ValidationIssue,
  ValidationResult,
} from "@pokemon-champions/schemas";
import type { TeamAnalysisContext } from "./teamAnalysis.js";
import { normalizeName } from "./teamTextFormat.js";
import { isMegaCapable } from "./teamValidation.js";

// Doubles brings 2 leads; singles brings 1 - the remainder of bringCount is
// backline. Cross-field/regulation-dependent rule, kept out of the zod
// schema itself per this codebase's existing shape-vs-rule split (see
// statAllocation.ts).
export function getBroughtCounts(regulation: Regulation): { leadCount: number; backlineCount: number } {
  const leadCount = regulation.battleFormat === "doubles" ? 2 : 1;
  return { leadCount, backlineCount: regulation.bringCount - leadCount };
}

// A stable snapshot of everything about a member's build that a strategy's
// advice could depend on - used both to populate a MemberReference's own
// buildFingerprint at import/edit time and to re-check staleness here.
export function computeMemberBuildFingerprint(member: TeamMember): string {
  return JSON.stringify({
    formId: member.formId,
    abilityId: member.abilityId,
    itemId: member.itemId,
    statAlignmentId: member.statAlignmentId,
    statAllocation: member.statAllocation,
    moveIds: member.moveIds,
  });
}

function resolvedName(member: TeamMember | undefined, context: TeamAnalysisContext): string | null {
  if (!member?.formId) return null;
  return context.formsById[member.formId]?.name ?? null;
}

// Checks one MemberReference wherever it appears - range, species match,
// and staleness. Returns [] when the reference is sound.
function checkMemberReference(
  ref: MemberReference,
  members: TeamMember[],
  context: TeamAnalysisContext,
  path: Array<string | number>,
): ValidationIssue[] {
  if (ref.memberIndex < 0 || ref.memberIndex >= members.length) {
    return [
      {
        code: "invalid-member-reference",
        severity: "error",
        message: `References roster slot ${ref.memberIndex + 1}, but the team only has ${members.length} slots.`,
        path: [...path, "memberIndex"],
      },
    ];
  }

  const member = members[ref.memberIndex];
  const liveName = resolvedName(member, context);
  if (liveName === null || normalizeName(liveName) !== normalizeName(ref.expectedPokemonName)) {
    return [
      {
        code: "stale-member-reference",
        severity: "error",
        message: `Expected "${ref.expectedPokemonName}" in roster slot ${ref.memberIndex + 1}, but it's now ${
          liveName ? `"${liveName}"` : "empty"
        } - this reference is no longer valid.`,
        path: [...path, "expectedPokemonName"],
      },
    ];
  }

  if (ref.buildFingerprint && member && computeMemberBuildFingerprint(member) !== ref.buildFingerprint) {
    return [
      {
        code: "build-changed-since-strategy",
        severity: "warning",
        message: `${liveName}'s build has changed since this strategy was written - review whether this advice still applies.`,
        path: [...path, "buildFingerprint"],
      },
    ];
  }

  return [];
}

function checkLeadCombination(
  combo: LeadCombination,
  index: number,
  members: TeamMember[],
  context: TeamAnalysisContext,
  regulation: Regulation,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const path: Array<string | number> = ["leadCombinations", index];

  combo.leadMembers.forEach((ref, i) => issues.push(...checkMemberReference(ref, members, context, [...path, "leadMembers", i])));
  combo.backlineMembers.forEach((ref, i) =>
    issues.push(...checkMemberReference(ref, members, context, [...path, "backlineMembers", i])),
  );
  combo.alternativeMembers.forEach((ref, i) =>
    issues.push(...checkMemberReference(ref, members, context, [...path, "alternativeMembers", i])),
  );

  const { leadCount, backlineCount } = getBroughtCounts(regulation);
  if (combo.leadMembers.length !== leadCount || combo.backlineMembers.length !== backlineCount) {
    issues.push({
      code: "wrong-brought-count",
      severity: "error",
      message: `${regulation.name} (${regulation.battleFormat}, bring ${regulation.bringCount}) expects ${leadCount} lead(s) and ${backlineCount} backline, but this plan has ${combo.leadMembers.length} lead(s) and ${combo.backlineMembers.length} backline.`,
      path,
    });
  }

  const broughtRefs = [...combo.leadMembers, ...combo.backlineMembers];
  const broughtIndexes = broughtRefs.map((r) => r.memberIndex);
  if (new Set(broughtIndexes).size !== broughtIndexes.length) {
    issues.push({
      code: "duplicate-member-in-combination",
      severity: "error",
      message: "The same roster slot appears more than once across this plan's lead and backline members.",
      path,
    });
  }

  if (combo.plannedMegaMember) {
    issues.push(...checkMemberReference(combo.plannedMegaMember, members, context, [...path, "plannedMegaMember"]));
    const isBrought = broughtIndexes.includes(combo.plannedMegaMember.memberIndex);
    const plannedMember = members[combo.plannedMegaMember.memberIndex];
    const plannedForm = plannedMember?.formId ? context.formsById[plannedMember.formId] : undefined;
    const plannedIsMegaCapable =
      plannedForm && plannedMember ? isMegaCapable(plannedForm, plannedMember.itemId, context.itemsById ?? {}) : false;
    if (!isBrought || !plannedIsMegaCapable) {
      issues.push({
        code: "invalid-planned-mega",
        severity: "error",
        message: "plannedMegaMember must be one of this plan's own brought members, and must actually be Mega-capable.",
        path: [...path, "plannedMegaMember"],
      });
    }
  }

  const megaCapableBroughtIndexes = broughtRefs
    .map((ref) => ref.memberIndex)
    .filter((memberIndex) => {
      const member = members[memberIndex];
      const form = member?.formId ? context.formsById[member.formId] : undefined;
      return form && member ? isMegaCapable(form, member.itemId, context.itemsById ?? {}) : false;
    });
  if (megaCapableBroughtIndexes.length > 1 && !combo.plannedMegaMember) {
    issues.push({
      code: "ambiguous-mega-evolution",
      severity: "error",
      message: `This plan brings ${megaCapableBroughtIndexes.length} Mega-capable Pokémon (only one may Mega Evolve per battle) with no plannedMegaMember to say which one - set plannedMegaMember to disambiguate.`,
      path,
    });
  } else if (megaCapableBroughtIndexes.length > 1 && combo.plannedMegaMember) {
    const otherMegaCapable = megaCapableBroughtIndexes.filter((i) => i !== combo.plannedMegaMember!.memberIndex);
    if (otherMegaCapable.length > 0) {
      issues.push({
        code: "ambiguous-mega-evolution",
        severity: "error",
        message: `This plan brings another Mega-capable Pokémon (roster slot ${otherMegaCapable[0]! + 1}) alongside plannedMegaMember - only one may Mega Evolve per battle.`,
        path,
      });
    }
  }

  combo.openingActions.forEach((action, i) => {
    issues.push(...checkMemberReference(action.member, members, context, [...path, "openingActions", i, "member"]));
    if (action.moveName) {
      const member = members[action.member.memberIndex];
      const hasMove = member?.moveIds.some((moveId) => {
        const move = context.movesById[moveId];
        return move && normalizeName(move.name) === normalizeName(action.moveName!);
      });
      if (!hasMove) {
        issues.push({
          code: "opening-action-move-not-equipped",
          severity: "warning",
          message: `"${action.moveName}" isn't one of this Pokémon's actual equipped moves.`,
          path: [...path, "openingActions", i, "moveName"],
        });
      }
    }
  });

  // Contingencies only make sense relative to this same plan's already-
  // locked brought set - a benched Pokémon can't be switched in mid-battle.
  // ContingencyPlan itself has no structured member reference (trigger/plan
  // are free text), so this only catches references the free text makes by
  // name - best-effort, not exhaustive, since there's no structured field
  // to check exactly. Real structured checking happens wherever a
  // contingency re-uses a MemberReference elsewhere in the document (it
  // doesn't today); this is left as a documented limitation rather than
  // parsing free text.

  return issues;
}

export function validateStrategyContent(
  content: StrategyContent,
  members: TeamMember[],
  regulation: Regulation,
  context: TeamAnalysisContext,
  archetypes: ArchetypeDefinition[],
): ValidationResult {
  const issues: ValidationIssue[] = [];

  content.memberRoles.forEach((entry, i) =>
    issues.push(...checkMemberReference(entry.member, members, context, ["memberRoles", i, "member"])),
  );

  content.leadCombinations.forEach((combo, i) => issues.push(...checkLeadCombination(combo, i, members, context, regulation)));

  const knownLeadIds = new Set(content.leadCombinations.map((c) => c.id).filter((id): id is string => !!id));
  const archetypeNames = new Set(archetypes.flatMap((a) => [normalizeName(a.id), normalizeName(a.name)]));
  content.matchups.forEach((matchup, i) => {
    const path: Array<string | number> = ["matchups", i];
    (matchup.recommendedLeadMembers ?? []).forEach((ref, j) =>
      issues.push(...checkMemberReference(ref, members, context, [...path, "recommendedLeadMembers", j])),
    );
    (matchup.recommendedBacklineMembers ?? []).forEach((ref, j) =>
      issues.push(...checkMemberReference(ref, members, context, [...path, "recommendedBacklineMembers", j])),
    );
    if (matchup.recommendedLeadId && !knownLeadIds.has(matchup.recommendedLeadId)) {
      issues.push({
        code: "unresolved-lead-reference",
        severity: "warning",
        message: `References lead combination "${matchup.recommendedLeadId}", which doesn't match any imported lead combination - falling back to this matchup's own bespoke members, if any.`,
        path: [...path, "recommendedLeadId"],
      });
    }
    if (!archetypeNames.has(normalizeName(matchup.opposingArchetype))) {
      issues.push({
        code: "unrecognized-archetype",
        severity: "info",
        message: `"${matchup.opposingArchetype}" doesn't match a known archetype - will be shown as a free-text matchup rather than a linked archetype card.`,
        path: [...path, "opposingArchetype"],
      });
    }
  });

  content.threats.forEach((threat, i) =>
    threat.defensiveAnswers.forEach((ref, j) =>
      issues.push(...checkMemberReference(ref, members, context, ["threats", i, "defensiveAnswers", j])),
    ),
  );

  content.variations.forEach((variation, i) => {
    if (variation.kind === "partial-change") {
      variation.changes.forEach((change, j) => {
        if (change.memberIndex < 0 || change.memberIndex >= members.length) {
          issues.push({
            code: "invalid-member-reference",
            severity: "error",
            message: `References roster slot ${change.memberIndex + 1}, but the team only has ${members.length} slots.`,
            path: ["variations", i, "changes", j, "memberIndex"],
          });
        }
      });
    }
  });

  return {
    valid: issues.every((issue) => issue.severity !== "error"),
    issues,
  };
}
