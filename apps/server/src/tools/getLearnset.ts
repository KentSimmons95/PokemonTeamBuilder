import { z } from "zod";
import { FORMS_BY_ID, LEARNSETS_BY_FORM_ID, MOVES_BY_ID } from "../lookups.js";
import { defineTool } from "./types.js";

const inputSchema = z.object({
  formId: z.string().min(1).describe("A PokemonForm id, e.g. \"garchomp-base\" (from search_pokedex)."),
});

export const getLearnsetTool = defineTool({
  name: "get_learnset",
  description:
    "Get a specific Pokemon form's full Regulation M-D learnset (move id, name, type, category, power, accuracy). Call this before proposing moveset changes so every suggested move is actually legal for that form - validate_team will reject moves outside this list.",
  inputSchema,
  handler: ({ formId }: z.infer<typeof inputSchema>) => {
    const form = FORMS_BY_ID[formId];
    if (!form) return { error: `No known Pokemon form for id "${formId}"` };

    const learnset = LEARNSETS_BY_FORM_ID[formId];
    if (!learnset) return { error: `No learnset data for "${form.name}"` };

    return {
      formId,
      formName: form.name,
      moves: learnset.moveIds.map((moveId) => {
        const move = MOVES_BY_ID[moveId];
        return move
          ? {
              moveId,
              name: move.name,
              type: move.type,
              category: move.category,
              power: move.power,
              accuracy: move.accuracy,
            }
          : { moveId, name: moveId };
      }),
    };
  },
});
