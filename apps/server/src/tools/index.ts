import { analyzeTeamTool } from "./analyzeTeam.js";
import { analyzeTeamSynergyTool } from "./analyzeTeamSynergy.js";
import { calculateDamageTool } from "./calculateDamage.js";
import { deduceStatPointsTool } from "./deduceStatPoints.js";
import { getLearnsetTool } from "./getLearnset.js";
import { proposeTeamEditTool } from "./proposeTeamEdit.js";
import { reviewBattleNotesTool } from "./reviewBattleNotes.js";
import { searchPokedexTool } from "./searchPokedex.js";
import { suggestLeadsTool } from "./suggestLeads.js";
import type { AgentTool } from "./types.js";
import { validateTeamTool } from "./validateTeam.js";

export const AGENT_TOOLS: AgentTool<any>[] = [
  validateTeamTool,
  analyzeTeamTool,
  searchPokedexTool,
  getLearnsetTool,
  calculateDamageTool,
  deduceStatPointsTool,
  proposeTeamEditTool,
  reviewBattleNotesTool,
  suggestLeadsTool,
  analyzeTeamSynergyTool,
];

export {
  analyzeTeamTool,
  analyzeTeamSynergyTool,
  calculateDamageTool,
  deduceStatPointsTool,
  getLearnsetTool,
  proposeTeamEditTool,
  reviewBattleNotesTool,
  searchPokedexTool,
  suggestLeadsTool,
  validateTeamTool,
};
export type { AgentTool } from "./types.js";
