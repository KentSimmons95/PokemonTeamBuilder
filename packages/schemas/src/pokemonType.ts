import { z } from "zod";

export const PokemonTypeSchema = z.enum([
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
]);

export type PokemonType = z.infer<typeof PokemonTypeSchema>;

export const ALL_POKEMON_TYPES: readonly PokemonType[] = PokemonTypeSchema.options;
