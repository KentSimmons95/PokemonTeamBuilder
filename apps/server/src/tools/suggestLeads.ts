import { suggestLeads } from "@pokemon-champions/rules-engine";
import { PokemonTypeSchema, TeamMemberSchema, TeamSchema } from "@pokemon-champions/schemas";
import { z } from "zod";
import { ABILITIES_BY_ID, FORMS_BY_ID, MOVES_BY_ID, STAT_ALIGNMENTS_BY_ID, TYPE_CHART } from "../lookups.js";
import { defineTool } from "./types.js";

const opponentSchema = z.union([
  z.object({
    kind: z.literal("type-core"),
    types: z.array(PokemonTypeSchema).min(1).max(2).describe("1-2 types representing the opponent archetype, e.g. [\"water\", \"ground\"]."),
  }),
  z.object({
    kind: z.literal("team"),
    members: z.array(TeamMemberSchema).describe("A known/scouted opposing roster - partial is fine, same as a parsed Showdown paste."),
  }),
]);

const inputSchema = z.object({
  team: TeamSchema,
  opponent: opponentSchema,
  topN: z.number().int().positive().max(10).optional().describe("How many ranked lead pairs to return. Defaults to 5."),
});

export const suggestLeadsTool = defineTool({
  name: "suggest_leads",
  description:
    "Rank every 2-of-roster lead pair from a built team against an opponent, either an abstract 1-2 type \"core\" (no real roster known) or a scouted/partial opposing team. Scoring is type-matchup multipliers only (no speed tiers, items, or stat spreads modeled), plus role-aware reasoning (e.g. Fake Out pressure, Tailwind speed control) from a small curated move/ability tag list - not a simulated mechanic. Use this when the user asks which Pokemon to lead with against a named archetype or a team they've scouted.",
  inputSchema,
  handler: ({ team, opponent, topN }: z.infer<typeof inputSchema>) => {
    const context = {
      formsById: FORMS_BY_ID,
      movesById: MOVES_BY_ID,
      statAlignmentsById: STAT_ALIGNMENTS_BY_ID,
      abilitiesById: ABILITIES_BY_ID,
      typeChart: TYPE_CHART,
    };
    return suggestLeads(team, opponent, context, topN);
  },
});
