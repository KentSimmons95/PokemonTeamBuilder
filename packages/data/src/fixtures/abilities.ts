import type { Ability } from "@pokemon-champions/schemas";
import { unverifiedBaseStatsSource } from "./provenanceSources.js";

export const ABILITY_FIXTURE: Ability[] = [
  { id: "flash-fire", name: "Flash Fire", provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/") },
  { id: "rough-skin", name: "Rough Skin", provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/") },
  { id: "levitate", name: "Levitate", provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/") },
  { id: "unaware", name: "Unaware", provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/") },
  { id: "commander", name: "Commander", provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/") },
];
