import type { Learnset } from "@pokemon-champions/schemas";
import { learnsetSource } from "./provenanceSources.js";

// One record per seeded base form. See learnsetSource() in
// provenanceSources.ts for sourcing/confidence notes - each list is a
// verified-but-not-necessarily-exhaustive subset of that species' real
// Champions movepool, chosen to keep packages/data's move catalog small
// (per the brief's "small validated fixture, not a full speculative
// Pokemon database" instruction) while sharing moves across species where
// the source data shows overlap (e.g. Dragon Pulse/Draco Meteor/Protect).
export const LEARNSET_FIXTURE: Learnset[] = [
  {
    formId: "heatran-base",
    moveIds: ["protect", "earth-power", "flash-cannon", "earthquake", "flamethrower", "stealth-rock", "taunt"],
    provenance: learnsetSource(
      "https://www.serebii.net/pokedex-champions/heatran/",
      "https://champdex.com/dex/heatran",
    ),
  },
  {
    formId: "garchomp-base",
    moveIds: ["earthquake", "dragon-pulse", "draco-meteor", "stealth-rock", "protect", "dragon-claw", "swords-dance"],
    provenance: learnsetSource(
      "https://www.serebii.net/pokedex-champions/garchomp/",
      "https://champdex.com/dex/garchomp",
    ),
  },
  {
    formId: "latias-base",
    moveIds: ["dragon-pulse", "icy-wind", "draco-meteor", "helping-hand", "tailwind", "calm-mind", "recover"],
    provenance: learnsetSource(
      "https://www.serebii.net/pokedex-champions/latias/",
      "https://champdex.com/dex/latias",
    ),
  },
  {
    formId: "latios-base",
    moveIds: ["draco-meteor", "tailwind", "dragon-pulse", "icy-wind", "calm-mind", "recover", "protect"],
    provenance: learnsetSource(
      "https://www.serebii.net/pokedex-champions/latios/",
      "https://champdex.com/dex/latios",
    ),
  },
  {
    formId: "dondozo-base",
    moveIds: ["heavy-slam", "liquidation", "earthquake", "protect", "rest", "surf"],
    provenance: learnsetSource(
      "https://www.serebii.net/pokedex-champions/dondozo/",
      "https://champdex.com/dex/dondozo",
    ),
  },
  {
    formId: "tatsugiri-base",
    moveIds: ["helping-hand", "taunt", "draco-meteor", "dragon-pulse", "icy-wind", "protect", "surf"],
    provenance: learnsetSource(
      "https://www.serebii.net/pokedex-champions/tatsugiri/",
      "https://champdex.com/dex/tatsugiri",
    ),
  },
];
