import { validateTeam } from "@pokemon-champions/rules-engine";
import { TeamSchema } from "@pokemon-champions/schemas";
import { z } from "zod";
import {
  DEFAULT_REGULATION,
  ELIGIBILITY_BY_FORM_ID,
  FORMS_BY_ID,
  ITEMS_BY_ID,
  LEARNSETS_BY_FORM_ID,
} from "../lookups.js";
import { defineTool } from "./types.js";

const inputSchema = z.object({ team: TeamSchema });

export const validateTeamTool = defineTool({
  name: "validate_team",
  description:
    "Check a team against Regulation M-D's legality rules (roster size, Species/Item Clause, move-legality against each Pokemon's real learnset, stat point budget, Mega limit). Call this before recommending a team as finished, and after any change to the roster.",
  inputSchema,
  handler: ({ team }: z.infer<typeof inputSchema>) =>
    validateTeam(team, {
      regulation: DEFAULT_REGULATION,
      formsById: FORMS_BY_ID,
      itemsById: ITEMS_BY_ID,
      eligibilityByFormId: ELIGIBILITY_BY_FORM_ID,
      learnsetsByFormId: LEARNSETS_BY_FORM_ID,
    }),
});
