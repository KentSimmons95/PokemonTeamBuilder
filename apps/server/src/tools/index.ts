import { analyzeTeamTool } from "./analyzeTeam.js";
import { getLearnsetTool } from "./getLearnset.js";
import { searchPokedexTool } from "./searchPokedex.js";
import type { AgentTool } from "./types.js";
import { validateTeamTool } from "./validateTeam.js";

export const AGENT_TOOLS: AgentTool<any>[] = [validateTeamTool, analyzeTeamTool, searchPokedexTool, getLearnsetTool];

export { analyzeTeamTool, getLearnsetTool, searchPokedexTool, validateTeamTool };
export type { AgentTool } from "./types.js";
