import { analyzeTeamDefense, analyzeTeamOffense, rankTeamSpeed } from "@pokemon-champions/rules-engine";
import { TeamSchema } from "@pokemon-champions/schemas";
import { z } from "zod";
import { ABILITIES_BY_ID, FORMS_BY_ID, MOVES_BY_ID, STAT_ALIGNMENTS_BY_ID, TYPE_CHART } from "../lookups.js";
import { defineTool } from "./types.js";

const inputSchema = z.object({
  team: TeamSchema,
  trickRoom: z.boolean().optional(),
  tailwind: z.boolean().optional(),
});

export const analyzeTeamTool = defineTool({
  name: "analyze_team",
  description:
    "Compute a built team's defensive type matchups (per attacking type, with modeled ability effects), offensive type coverage (best multiplier each of the 18 types can achieve), and speed tiers (optionally under Trick Room or Tailwind). Use this to reason about team weaknesses and gaps before recommending changes.",
  inputSchema,
  handler: ({ team, trickRoom, tailwind }: z.infer<typeof inputSchema>) => {
    const context = {
      formsById: FORMS_BY_ID,
      movesById: MOVES_BY_ID,
      statAlignmentsById: STAT_ALIGNMENTS_BY_ID,
      abilitiesById: ABILITIES_BY_ID,
      typeChart: TYPE_CHART,
    };
    return {
      defense: analyzeTeamDefense(team, context),
      offense: analyzeTeamOffense(team, context),
      speed: rankTeamSpeed(team, context, { trickRoom, tailwind }),
    };
  },
});
