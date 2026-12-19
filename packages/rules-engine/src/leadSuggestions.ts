import type { PokemonType, Team, TeamMember } from "@pokemon-champions/schemas";
import { getMemberRoleTags, ROLE_TAG_LABELS, type RoleTag } from "./roleTags.js";
import { analyzeTeamDefense, analyzeTeamOffense, type TeamAnalysisContext } from "./teamAnalysis.js";
import { analyzeMatchup } from "./teamMatchup.js";

// Which opponent to rank leads against: an abstract 1-2 type "core" (no
// real roster known, e.g. "what should I lead vs a Water/Ground team?"),
// or a concrete/partial roster - typically the same ephemeral,
// never-saved TeamMember[] the Scout screen already produces by parsing a
// pasted Showdown team (see scout.tsx).
export type OpponentInput = { kind: "type-core"; types: PokemonType[] } | { kind: "team"; members: TeamMember[] };

export interface LeadCandidate {
  memberIndexes: [number, number];
  formIds: [string | null, string | null];
  /** Avg best multiplier the opponent achieves on this pair - lower is safer. */
  incomingScore: number;
  /** Avg best multiplier this pair achieves on the opponent - higher is better. */
  outgoingScore: number;
  /** outgoingScore - incomingScore; candidates are ranked by this descending. */
  netScore: number;
  roleTags: RoleTag[];
  reasoning: string[];
  backline: { memberIndexes: number[]; formIds: (string | null)[] };
}

function average(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;
}

function scoreAgainstTeam(
  pair: TeamMember[],
  opponentMembers: TeamMember[],
  context: TeamAnalysisContext,
): { incomingScore: number; outgoingScore: number } {
  const { incomingThreats, outgoingCoverage } = analyzeMatchup(pair, opponentMembers, context);
  return {
    incomingScore: average(incomingThreats.map((entry) => entry.threats[0]?.multiplier ?? 1)),
    outgoingScore: average(outgoingCoverage.map((entry) => entry.threats[0]?.multiplier ?? 1)),
  };
}

function scoreAgainstTypeCore(
  team: Team,
  pairIndexes: [number, number],
  types: PokemonType[],
  context: TeamAnalysisContext,
): { incomingScore: number; outgoingScore: number } {
  const pairTeam: Team = { ...team, members: pairIndexes.map((index) => team.members[index]) };
  const defense = analyzeTeamDefense(pairTeam, context);
  const offense = analyzeTeamOffense(pairTeam, context);
  return {
    incomingScore: average(defense.flatMap((profile) => types.map((type) => profile.effectivenessByAttackingType[type]))),
    outgoingScore: average(types.map((type) => offense.find((entry) => entry.defendingType === type)?.bestMultiplier ?? 0)),
  };
}

// Ranks every 2-of-N lead pair from the team's resolved roster slots by net
// type-matchup advantage against the given opponent, no speed-tier or
// held-item modeling (same caveat as the underlying teamAnalysis.ts /
// teamMatchup.ts functions this reuses). Role-tag reasoning is a curated
// lookup (roleTags.ts), not a simulated mechanic.
export function suggestLeads(team: Team, opponent: OpponentInput, context: TeamAnalysisContext, topN = 5): LeadCandidate[] {
  const resolvedIndexes = team.members
    .map((member, index) => (member.formId !== null ? index : null))
    .filter((index): index is number => index !== null);

  const candidates: LeadCandidate[] = [];

  for (let a = 0; a < resolvedIndexes.length; a++) {
    for (let b = a + 1; b < resolvedIndexes.length; b++) {
      const memberIndexes: [number, number] = [resolvedIndexes[a]!, resolvedIndexes[b]!];
      const pair = memberIndexes.map((index) => team.members[index]);

      const { incomingScore, outgoingScore } =
        opponent.kind === "team"
          ? scoreAgainstTeam(pair, opponent.members, context)
          : scoreAgainstTypeCore(team, memberIndexes, opponent.types, context);

      const roleTags = [...new Set(pair.flatMap((member) => getMemberRoleTags(member)))];
      const reasoning = roleTags.map((tag) => ROLE_TAG_LABELS[tag]);
      if (outgoingScore > incomingScore) {
        reasoning.push(
          `This pair hits harder (avg ${outgoingScore.toFixed(1)}x) than it gets hit (avg ${incomingScore.toFixed(1)}x) against this opponent.`,
        );
      } else if (incomingScore > outgoingScore) {
        reasoning.push(
          `This pair is more exposed (avg ${incomingScore.toFixed(1)}x incoming) than it threatens (avg ${outgoingScore.toFixed(1)}x outgoing) - lead with care.`,
        );
      }

      const backlineIndexes = resolvedIndexes.filter((index) => !memberIndexes.includes(index));

      candidates.push({
        memberIndexes,
        formIds: [team.members[memberIndexes[0]]!.formId, team.members[memberIndexes[1]]!.formId],
        incomingScore,
        outgoingScore,
        netScore: outgoingScore - incomingScore,
        roleTags,
        reasoning,
        backline: {
          memberIndexes: backlineIndexes,
          formIds: backlineIndexes.map((index) => team.members[index]!.formId),
        },
      });
    }
  }

  candidates.sort((a, b) => b.netScore - a.netScore);
  return candidates.slice(0, topN);
}
