import type { Species } from "@pokemon-champions/schemas";
import { scrapedChampionsDexSource } from "./provenanceSources.js";

// Scraped from Serebii's Champions dex - see scripts/scrapeChampionsDex.ts and
// scripts/mergeScrapedBatch.ts. Regulation M-D legal species only (Serebii does
// not serve pages for banned species - see ARCHITECTURE.md).
export const SPECIES_FIXTURE: Species[] = [
  {
    id: "heatran",
    name: "Heatran",
    dexNumber: 485,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/heatran/"),
  },
  {
    id: "garchomp",
    name: "Garchomp",
    dexNumber: 445,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/garchomp/"),
  },
  {
    id: "latias",
    name: "Latias",
    dexNumber: 380,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/latias/"),
  },
  {
    id: "latios",
    name: "Latios",
    dexNumber: 381,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/latios/"),
  },
  {
    id: "dondozo",
    name: "Dondozo",
    dexNumber: 977,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/dondozo/"),
  },
  {
    id: "tatsugiri",
    name: "Tatsugiri",
    dexNumber: 978,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/tatsugiri/"),
  },
  {
    id: "incineroar",
    name: "Incineroar",
    dexNumber: 727,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/incineroar/"),
  },
  {
    id: "rillaboom",
    name: "Rillaboom",
    dexNumber: 812,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/rillaboom/"),
  },
  {
    id: "grimmsnarl",
    name: "Grimmsnarl",
    dexNumber: 861,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/grimmsnarl/"),
  },
  {
    id: "indeedee",
    name: "Indeedee",
    dexNumber: 876,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/indeedee/"),
  },
  {
    id: "gholdengo",
    name: "Gholdengo",
    dexNumber: 1000,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/gholdengo/"),
  },
  {
    id: "dragapult",
    name: "Dragapult",
    dexNumber: 887,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/dragapult/"),
  },
  {
    id: "torkoal",
    name: "Torkoal",
    dexNumber: 324,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/torkoal/"),
  },
  {
    id: "whimsicott",
    name: "Whimsicott",
    dexNumber: 547,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/whimsicott/"),
  },
  {
    id: "volcarona",
    name: "Volcarona",
    dexNumber: 637,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/volcarona/"),
  },
  {
    id: "palafin",
    name: "Palafin",
    dexNumber: 964,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/palafin/"),
  },
  {
    id: "kingambit",
    name: "Kingambit",
    dexNumber: 983,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/kingambit/"),
  },
  {
    id: "annihilape",
    name: "Annihilape",
    dexNumber: 979,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/annihilape/"),
  },
  {
    id: "pelipper",
    name: "Pelipper",
    dexNumber: 279,
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/pelipper/"),
  },
];
