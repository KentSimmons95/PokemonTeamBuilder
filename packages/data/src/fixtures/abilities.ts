import type { Ability } from "@pokemon-champions/schemas";
import { ABILITY_EFFECT_SOURCE, scrapedChampionsDexSource } from "./provenanceSources.js";

// Union of every ability referenced by POKEMON_FORM_FIXTURE, scraped from
// Serebii's Champions dex alongside the species that carry them.
const SCRAPE_SOURCE = scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/");

export const ABILITY_FIXTURE: Ability[] = [
  {
    id: "flash-fire",
    name: "Flash Fire",
    effects: [{ kind: "type-immunity", type: "fire" }],
    provenance: ABILITY_EFFECT_SOURCE,
  },
  { id: "flame-body", name: "Flame Body", effects: [], provenance: SCRAPE_SOURCE },
  { id: "sand-veil", name: "Sand Veil", effects: [], provenance: SCRAPE_SOURCE },
  { id: "rough-skin", name: "Rough Skin", effects: [], provenance: SCRAPE_SOURCE },
  {
    id: "levitate",
    name: "Levitate",
    effects: [{ kind: "type-immunity", type: "ground" }],
    provenance: ABILITY_EFFECT_SOURCE,
  },
  { id: "unaware", name: "Unaware", effects: [], provenance: SCRAPE_SOURCE },
  { id: "oblivious", name: "Oblivious", effects: [], provenance: SCRAPE_SOURCE },
  { id: "water-veil", name: "Water Veil", effects: [], provenance: SCRAPE_SOURCE },
  { id: "commander", name: "Commander", effects: [], provenance: SCRAPE_SOURCE },
  { id: "storm-drain", name: "Storm Drain", effects: [], provenance: SCRAPE_SOURCE },
  { id: "blaze", name: "Blaze", effects: [], provenance: SCRAPE_SOURCE },
  { id: "intimidate", name: "Intimidate", effects: [], provenance: SCRAPE_SOURCE },
  { id: "overgrow", name: "Overgrow", effects: [], provenance: SCRAPE_SOURCE },
  { id: "grassy-surge", name: "Grassy Surge", effects: [], provenance: SCRAPE_SOURCE },
  { id: "prankster", name: "Prankster", effects: [], provenance: SCRAPE_SOURCE },
  { id: "frisk", name: "Frisk", effects: [], provenance: SCRAPE_SOURCE },
  { id: "pickpocket", name: "Pickpocket", effects: [], provenance: SCRAPE_SOURCE },
  { id: "inner-focus", name: "Inner Focus", effects: [], provenance: SCRAPE_SOURCE },
  { id: "synchronize", name: "Synchronize", effects: [], provenance: SCRAPE_SOURCE },
  { id: "psychic-surge", name: "Psychic Surge", effects: [], provenance: SCRAPE_SOURCE },
  { id: "own-tempo", name: "Own Tempo", effects: [], provenance: SCRAPE_SOURCE },
  { id: "good-as-gold", name: "Good as Gold", effects: [], provenance: SCRAPE_SOURCE },
  { id: "clear-body", name: "Clear Body", effects: [], provenance: SCRAPE_SOURCE },
  { id: "infiltrator", name: "Infiltrator", effects: [], provenance: SCRAPE_SOURCE },
  { id: "cursed-body", name: "Cursed Body", effects: [], provenance: SCRAPE_SOURCE },
  { id: "white-smoke", name: "White Smoke", effects: [], provenance: SCRAPE_SOURCE },
  { id: "drought", name: "Drought", effects: [], provenance: SCRAPE_SOURCE },
  { id: "shell-armor", name: "Shell Armor", effects: [], provenance: SCRAPE_SOURCE },
  { id: "chlorophyll", name: "Chlorophyll", effects: [], provenance: SCRAPE_SOURCE },
  { id: "swarm", name: "Swarm", effects: [], provenance: SCRAPE_SOURCE },
  { id: "zero-to-hero", name: "Zero to Hero", effects: [], provenance: SCRAPE_SOURCE },
  { id: "defiant", name: "Defiant", effects: [], provenance: SCRAPE_SOURCE },
  { id: "supreme-overlord", name: "Supreme Overlord", effects: [], provenance: SCRAPE_SOURCE },
  { id: "pressure", name: "Pressure", effects: [], provenance: SCRAPE_SOURCE },
  { id: "vital-spirit", name: "Vital Spirit", effects: [], provenance: SCRAPE_SOURCE },
  { id: "keen-eye", name: "Keen Eye", effects: [], provenance: SCRAPE_SOURCE },
  { id: "drizzle", name: "Drizzle", effects: [], provenance: SCRAPE_SOURCE },
  { id: "rain-dish", name: "Rain Dish", effects: [], provenance: SCRAPE_SOURCE },
];
