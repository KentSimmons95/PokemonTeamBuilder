import type { Ability } from "@pokemon-champions/schemas";
import { scrapedChampionsDexSource } from "./provenanceSources.js";

// Union of every ability referenced by POKEMON_FORM_FIXTURE, scraped from
// Serebii's Champions dex alongside the species that carry them.
const SCRAPE_SOURCE = scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/");

export const ABILITY_FIXTURE: Ability[] = [
  { id: "flash-fire", name: "Flash Fire", provenance: SCRAPE_SOURCE },
  { id: "flame-body", name: "Flame Body", provenance: SCRAPE_SOURCE },
  { id: "sand-veil", name: "Sand Veil", provenance: SCRAPE_SOURCE },
  { id: "rough-skin", name: "Rough Skin", provenance: SCRAPE_SOURCE },
  { id: "levitate", name: "Levitate", provenance: SCRAPE_SOURCE },
  { id: "unaware", name: "Unaware", provenance: SCRAPE_SOURCE },
  { id: "oblivious", name: "Oblivious", provenance: SCRAPE_SOURCE },
  { id: "water-veil", name: "Water Veil", provenance: SCRAPE_SOURCE },
  { id: "commander", name: "Commander", provenance: SCRAPE_SOURCE },
  { id: "storm-drain", name: "Storm Drain", provenance: SCRAPE_SOURCE },
  { id: "blaze", name: "Blaze", provenance: SCRAPE_SOURCE },
  { id: "intimidate", name: "Intimidate", provenance: SCRAPE_SOURCE },
  { id: "overgrow", name: "Overgrow", provenance: SCRAPE_SOURCE },
  { id: "grassy-surge", name: "Grassy Surge", provenance: SCRAPE_SOURCE },
  { id: "prankster", name: "Prankster", provenance: SCRAPE_SOURCE },
  { id: "frisk", name: "Frisk", provenance: SCRAPE_SOURCE },
  { id: "pickpocket", name: "Pickpocket", provenance: SCRAPE_SOURCE },
  { id: "inner-focus", name: "Inner Focus", provenance: SCRAPE_SOURCE },
  { id: "synchronize", name: "Synchronize", provenance: SCRAPE_SOURCE },
  { id: "psychic-surge", name: "Psychic Surge", provenance: SCRAPE_SOURCE },
  { id: "own-tempo", name: "Own Tempo", provenance: SCRAPE_SOURCE },
  { id: "good-as-gold", name: "Good as Gold", provenance: SCRAPE_SOURCE },
  { id: "clear-body", name: "Clear Body", provenance: SCRAPE_SOURCE },
  { id: "infiltrator", name: "Infiltrator", provenance: SCRAPE_SOURCE },
  { id: "cursed-body", name: "Cursed Body", provenance: SCRAPE_SOURCE },
  { id: "white-smoke", name: "White Smoke", provenance: SCRAPE_SOURCE },
  { id: "drought", name: "Drought", provenance: SCRAPE_SOURCE },
  { id: "shell-armor", name: "Shell Armor", provenance: SCRAPE_SOURCE },
  { id: "chlorophyll", name: "Chlorophyll", provenance: SCRAPE_SOURCE },
  { id: "swarm", name: "Swarm", provenance: SCRAPE_SOURCE },
  { id: "zero-to-hero", name: "Zero to Hero", provenance: SCRAPE_SOURCE },
  { id: "defiant", name: "Defiant", provenance: SCRAPE_SOURCE },
  { id: "supreme-overlord", name: "Supreme Overlord", provenance: SCRAPE_SOURCE },
  { id: "pressure", name: "Pressure", provenance: SCRAPE_SOURCE },
  { id: "vital-spirit", name: "Vital Spirit", provenance: SCRAPE_SOURCE },
  { id: "keen-eye", name: "Keen Eye", provenance: SCRAPE_SOURCE },
  { id: "drizzle", name: "Drizzle", provenance: SCRAPE_SOURCE },
  { id: "rain-dish", name: "Rain Dish", provenance: SCRAPE_SOURCE },
];
