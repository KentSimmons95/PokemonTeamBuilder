import type { Move } from "@pokemon-champions/schemas";
import { unverifiedBaseStatsSource } from "./provenanceSources.js";

const src = () => unverifiedBaseStatsSource("https://champions.pokemon.com/");

// Enough moves to build one legal example doubles team for the fixture
// species. Power/accuracy/PP reflect long-established values, not
// independently re-fetched this session - fine for exercising team/legality
// validation (this pass's scope), but should be reconfirmed before being
// used for the later damage-calculation work.
export const MOVE_FIXTURE: Move[] = [
  { id: "protect", name: "Protect", type: "normal", category: "status", power: null, accuracy: null, pp: 10, provenance: src() },
  { id: "earth-power", name: "Earth Power", type: "ground", category: "special", power: 90, accuracy: 100, pp: 10, provenance: src() },
  { id: "dragon-pulse", name: "Dragon Pulse", type: "dragon", category: "special", power: 85, accuracy: 100, pp: 10, provenance: src() },
  { id: "flash-cannon", name: "Flash Cannon", type: "steel", category: "special", power: 80, accuracy: 100, pp: 10, provenance: src() },
  { id: "stealth-rock", name: "Stealth Rock", type: "rock", category: "status", power: null, accuracy: null, pp: 20, provenance: src() },
  { id: "icy-wind", name: "Icy Wind", type: "ice", category: "special", power: 55, accuracy: 95, pp: 15, provenance: src() },
  { id: "tailwind", name: "Tailwind", type: "flying", category: "status", power: null, accuracy: null, pp: 15, provenance: src() },
  { id: "helping-hand", name: "Helping Hand", type: "normal", category: "status", power: null, accuracy: null, pp: 20, provenance: src() },
  { id: "draco-meteor", name: "Draco Meteor", type: "dragon", category: "special", power: 130, accuracy: 90, pp: 5, provenance: src() },
  { id: "scald", name: "Scald", type: "water", category: "special", power: 80, accuracy: 100, pp: 15, provenance: src() },
  { id: "heavy-slam", name: "Heavy Slam", type: "steel", category: "physical", power: null, accuracy: 100, pp: 10, provenance: src() },
  { id: "earthquake", name: "Earthquake", type: "ground", category: "physical", power: 100, accuracy: 100, pp: 10, provenance: src() },
];
