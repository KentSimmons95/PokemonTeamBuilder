import { z } from "zod";
import { FORMS_BY_POKEMON_ID, POKEMON_BY_ID } from "../lookups.js";
import { defineTool } from "./types.js";

const inputSchema = z.object({
  query: z.string().min(1).describe("Case-insensitive substring to match against a Pokemon's name, e.g. \"garchomp\" or \"char\"."),
});

const MAX_RESULTS = 10;

export const searchPokedexTool = defineTool({
  name: "search_pokedex",
  description:
    "Look up Pokemon by (partial) name and return their real forms - id, typing, base stats, and which abilities each form can have. Use this instead of recalling species data from memory, since the game data here (Regulation M-D's dex) may differ from what you remember.",
  inputSchema,
  handler: ({ query }: z.infer<typeof inputSchema>) => {
    const needle = query.toLowerCase();
    const matches = Object.values(POKEMON_BY_ID).filter((pokemon) => pokemon.name.toLowerCase().includes(needle));
    return matches.slice(0, MAX_RESULTS).map((pokemon) => ({
      pokemonId: pokemon.id,
      name: pokemon.name,
      dexNumber: pokemon.dexNumber,
      forms: (FORMS_BY_POKEMON_ID[pokemon.id] ?? []).map((form) => ({
        formId: form.id,
        name: form.name,
        isMega: form.isMega,
        types: form.types,
        baseStats: form.baseStats,
        abilityIds: form.abilityIds,
      })),
    }));
  },
});
