import { analyzeTeamSynergy } from "@pokemon-champions/rules-engine";
import { TeamSchema } from "@pokemon-champions/schemas";
import { z } from "zod";
import { ABILITIES_BY_ID, FORMS_BY_ID, MOVES_BY_ID, STAT_ALIGNMENTS_BY_ID, TYPE_CHART } from "../lookups.js";
import { defineTool } from "./types.js";

const inputSchema = z.object({ team: TeamSchema });

export const analyzeTeamSynergyTool = defineTool({
  name: "analyze_team_synergy",
  description:
    "Check a built team for redundant shared weaknesses (2+ members taking the same 4x/2x hit) and role coverage (speed control, redirection, setup, Intimidate pressure, etc., from a small curated move/ability tag list - not a simulated mechanic). No opponent needed. Use this when the user asks about gaps, redundancy, or what roles a team is missing.",
  inputSchema,
  handler: ({ team }: z.infer<typeof inputSchema>) => {
    const context = {
      formsById: FORMS_BY_ID,
      movesById: MOVES_BY_ID,
      statAlignmentsById: STAT_ALIGNMENTS_BY_ID,
      abilitiesById: ABILITIES_BY_ID,
      typeChart: TYPE_CHART,
    };
    return analyzeTeamSynergy(team, context);
  },
});
