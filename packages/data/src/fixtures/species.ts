import type { Species } from "@pokemon-champions/schemas";
import { unverifiedBaseStatsSource } from "./provenanceSources.js";

// A small, deliberately narrow set covering Regulation M-D's new additions
// (per the brief's closing instruction: a verified fixture, not a
// speculative full dex). Mega forms are intentionally NOT included yet -
// see pokemonForms.ts for why.
export const SPECIES_FIXTURE: Species[] = [
  {
    id: "heatran",
    name: "Heatran",
    dexNumber: 485,
    provenance: unverifiedBaseStatsSource(
      "https://bulbapedia.bulbagarden.net/wiki/Heatran_(Pok%C3%A9mon)",
    ),
  },
  {
    id: "garchomp",
    name: "Garchomp",
    dexNumber: 445,
    provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/"),
  },
  {
    id: "latias",
    name: "Latias",
    dexNumber: 380,
    provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/"),
  },
  {
    id: "latios",
    name: "Latios",
    dexNumber: 381,
    provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/"),
  },
  {
    id: "dondozo",
    name: "Dondozo",
    dexNumber: 977,
    provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/"),
  },
  {
    id: "tatsugiri",
    name: "Tatsugiri",
    dexNumber: 978,
    provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/"),
  },
];
