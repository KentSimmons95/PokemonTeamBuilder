import type { PokemonForm } from "@pokemon-champions/schemas";
import { unverifiedBaseStatsSource } from "./provenanceSources.js";

// Base forms only. Regulation M-D adds Mega Heatran/Latias/Latios/Tatsugiri,
// but this session could only find partial, aggregator-sourced stat deltas
// for Mega Heatran (Attack and Special Attack/Defense changes, missing
// HP/Speed) - not enough to responsibly ship as "verified" seed data. Per
// the brief's "never fabricate" principle, Mega forms are left out of this
// fixture rather than filled in with incomplete/guessed numbers. The Mega
// mechanism itself (isMega/baseFormId, multi-mega-roster handling) is
// instead exercised by synthetic, clearly-labeled fixtures in
// packages/rules-engine's tests. Revisit once official Mega stats are
// confirmed (data-acquisition phase).
export const POKEMON_FORM_FIXTURE: PokemonForm[] = [
  {
    id: "heatran-base",
    speciesId: "heatran",
    name: "Heatran",
    isMega: false,
    baseFormId: null,
    types: ["fire", "steel"],
    baseStats: {
      hp: 91,
      attack: 90,
      defense: 106,
      specialAttack: 130,
      specialDefense: 106,
      speed: 77,
    },
    abilityIds: ["flash-fire"],
    provenance: unverifiedBaseStatsSource(
      "https://bulbapedia.bulbagarden.net/wiki/Heatran_(Pok%C3%A9mon)",
    ),
  },
  {
    id: "garchomp-base",
    speciesId: "garchomp",
    name: "Garchomp",
    isMega: false,
    baseFormId: null,
    types: ["dragon", "ground"],
    baseStats: {
      hp: 108,
      attack: 130,
      defense: 95,
      specialAttack: 80,
      specialDefense: 85,
      speed: 102,
    },
    abilityIds: ["rough-skin"],
    provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/"),
  },
  {
    id: "latias-base",
    speciesId: "latias",
    name: "Latias",
    isMega: false,
    baseFormId: null,
    types: ["dragon", "psychic"],
    baseStats: {
      hp: 80,
      attack: 80,
      defense: 90,
      specialAttack: 110,
      specialDefense: 130,
      speed: 110,
    },
    abilityIds: ["levitate"],
    provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/"),
  },
  {
    id: "latios-base",
    speciesId: "latios",
    name: "Latios",
    isMega: false,
    baseFormId: null,
    types: ["dragon", "psychic"],
    baseStats: {
      hp: 80,
      attack: 90,
      defense: 80,
      specialAttack: 130,
      specialDefense: 110,
      speed: 110,
    },
    abilityIds: ["levitate"],
    provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/"),
  },
  {
    id: "dondozo-base",
    speciesId: "dondozo",
    name: "Dondozo",
    isMega: false,
    baseFormId: null,
    types: ["water"],
    baseStats: {
      hp: 150,
      attack: 100,
      defense: 115,
      specialAttack: 65,
      specialDefense: 65,
      speed: 35,
    },
    abilityIds: ["unaware"],
    provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/"),
  },
  {
    id: "tatsugiri-base",
    speciesId: "tatsugiri",
    name: "Tatsugiri",
    isMega: false,
    baseFormId: null,
    types: ["dragon", "water"],
    baseStats: {
      hp: 68,
      attack: 50,
      defense: 60,
      specialAttack: 120,
      specialDefense: 95,
      speed: 82,
    },
    abilityIds: ["commander"],
    provenance: unverifiedBaseStatsSource("https://champions.pokemon.com/"),
  },
];
