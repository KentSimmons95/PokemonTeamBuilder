import { computeMemberBuildFingerprint } from "@pokemon-champions/rules-engine";
import type { LeadCombination, MatchupStrategy, MemberReference, TeamMember, ThreatEntry } from "@pokemon-champions/schemas";

// Refreshes exactly one MemberReference's buildFingerprint against the
// live team - used by the per-entry edit/create flow so saving one entry
// only ever touches that entry's own references, never a document-wide
// map (see storage.ts's note on why that matters: it's what keeps one
// entry's edit from silently clearing an unrelated entry's "needs review"
// flag for the same roster slot).
function refreshRef(ref: MemberReference, members: TeamMember[]): MemberReference {
  const member = members[ref.memberIndex];
  return member ? { ...ref, buildFingerprint: computeMemberBuildFingerprint(member) } : ref;
}

export function refreshLeadCombinationFingerprints(combo: LeadCombination, members: TeamMember[]): LeadCombination {
  return {
    ...combo,
    leadMembers: combo.leadMembers.map((r) => refreshRef(r, members)),
    backlineMembers: combo.backlineMembers.map((r) => refreshRef(r, members)),
    alternativeMembers: combo.alternativeMembers.map((r) => refreshRef(r, members)),
    plannedMegaMember: combo.plannedMegaMember ? refreshRef(combo.plannedMegaMember, members) : combo.plannedMegaMember,
    openingActions: combo.openingActions.map((a) => ({ ...a, member: refreshRef(a.member, members) })),
  };
}

export function refreshMatchupFingerprints(matchup: MatchupStrategy, members: TeamMember[]): MatchupStrategy {
  return {
    ...matchup,
    recommendedLeadMembers: matchup.recommendedLeadMembers?.map((r) => refreshRef(r, members)),
    recommendedBacklineMembers: matchup.recommendedBacklineMembers?.map((r) => refreshRef(r, members)),
  };
}

export function refreshThreatFingerprints(threat: ThreatEntry, members: TeamMember[]): ThreatEntry {
  return { ...threat, defensiveAnswers: threat.defensiveAnswers.map((r) => refreshRef(r, members)) };
}

export function moveArrayItem<T>(array: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= array.length) return array;
  const copy = [...array];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item!);
  return copy;
}

export function removeArrayItem<T>(array: T[], index: number): T[] {
  return array.filter((_, i) => i !== index);
}
