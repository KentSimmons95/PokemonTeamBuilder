import {
  analyzeMatchup,
  analyzeTeamDefense,
  analyzeTeamOffense,
  analyzeTeamSynergy,
  rankAllLeadPairs,
  rankTeamSpeed,
  suggestLeads,
  type OpponentContext,
  type OpponentInput,
  type SpeedTierOptions,
} from "@pokemon-champions/rules-engine";
import type { Team, TeamMember } from "@pokemon-champions/schemas";
import { ABILITIES_BY_ID, FORMS_BY_ID, ITEMS_BY_ID, MOVES_BY_ID, STAT_ALIGNMENTS_BY_ID, TYPE_CHART } from "./lookups";

const context = {
  formsById: FORMS_BY_ID,
  movesById: MOVES_BY_ID,
  statAlignmentsById: STAT_ALIGNMENTS_BY_ID,
  abilitiesById: ABILITIES_BY_ID,
  itemsById: ITEMS_BY_ID,
  typeChart: TYPE_CHART,
};

export function getTeamDefense(team: Team) {
  return analyzeTeamDefense(team, context);
}

export function getTeamOffense(team: Team) {
  return analyzeTeamOffense(team, context);
}

export function getTeamSpeedTiers(team: Team, options?: SpeedTierOptions) {
  return rankTeamSpeed(team, context, options);
}

export function getTeamMatchup(myMembers: TeamMember[], opponentMembers: TeamMember[]) {
  return analyzeMatchup(myMembers, opponentMembers, context);
}

export function getLeadSuggestions(team: Team, opponent: OpponentInput, topN?: number) {
  return suggestLeads(team, opponent, context, topN);
}

export function getTeamSynergy(team: Team) {
  return analyzeTeamSynergy(team, context);
}

export function getBattleStrategy(team: Team, opponent: OpponentContext) {
  return rankAllLeadPairs(team, opponent, context);
}
