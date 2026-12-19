import type { TeamMember } from "@pokemon-champions/schemas";
import type { TeamAnalysisContext } from "./teamAnalysis.js";
import { getEffectiveness } from "./typeEffectiveness.js";

// Team-vs-team scouting (unlike teamAnalysis.ts's analyzeTeamDefense/
// analyzeTeamOffense, which each evaluate one team against the 18 generic
// single types): given two real rosters, computes every actual-move-vs-
// actual-Pokemon matchup in both directions. Takes TeamMember[] directly
// rather than a full Team - the opponent side is typically an ephemeral,
// never-saved roster parsed from pasted Showdown text, not a real Team
// record with its own id/name/versioning.
export interface MatchupThreat {
  /** Index into the attacking roster (the side whose move is being evaluated). */
  attackerMemberIndex: number;
  moveId: string;
  multiplier: number;
}

export interface MatchupMemberEntry {
  /** Index into the defending roster (the side being hit). */
  memberIndex: number;
  formId: string | null;
  /** Every attacking move's multiplier against this member, sorted highest (most threatening/most useful) first. Empty if this slot has no resolved form. */
  threats: MatchupThreat[];
}

export interface TeamMatchupResult {
  /** One entry per member of myMembers: how the opponent's revealed moves threaten them. */
  incomingThreats: MatchupMemberEntry[];
  /** One entry per member of opponentMembers: how well myMembers' moves hit them. */
  outgoingCoverage: MatchupMemberEntry[];
}

// Status moves (power === null) are skipped, same convention as
// analyzeTeamOffense - there's no offensive multiplier to rank for them.
function computeDirection(
  defendingMembers: TeamMember[],
  attackingMembers: TeamMember[],
  context: TeamAnalysisContext,
): MatchupMemberEntry[] {
  const { formsById, movesById, abilitiesById, typeChart } = context;

  return defendingMembers.map((defender, memberIndex) => {
    const defenderForm = defender.formId ? formsById[defender.formId] : undefined;
    const threats: MatchupThreat[] = [];

    if (defenderForm) {
      const defenderAbility = defender.abilityId ? abilitiesById[defender.abilityId] : undefined;
      attackingMembers.forEach((attacker, attackerMemberIndex) => {
        const attackerAbility = attacker.abilityId ? abilitiesById[attacker.abilityId] : undefined;
        attacker.moveIds.forEach((moveId) => {
          const move = movesById[moveId];
          if (!move || move.power === null) return;
          const multiplier = getEffectiveness(move.type, defenderForm.types, typeChart, defenderAbility, attackerAbility);
          threats.push({ attackerMemberIndex, moveId, multiplier });
        });
      });
      threats.sort((a, b) => b.multiplier - a.multiplier);
    }

    return { memberIndex, formId: defender.formId, threats };
  });
}

export function analyzeMatchup(
  myMembers: TeamMember[],
  opponentMembers: TeamMember[],
  context: TeamAnalysisContext,
): TeamMatchupResult {
  return {
    incomingThreats: computeDirection(myMembers, opponentMembers, context),
    outgoingCoverage: computeDirection(opponentMembers, myMembers, context),
  };
}
