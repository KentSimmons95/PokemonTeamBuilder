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
  { id: "heavy-slam", name: "Heavy Slam", type: "steel", category: "physical", power: null, accuracy: 100, pp: 10, provenance: src() },
  { id: "earthquake", name: "Earthquake", type: "ground", category: "physical", power: 100, accuracy: 100, pp: 10, provenance: src() },
  // Added alongside learnsets.ts - see LEARNSET_FIXTURE/learnsetSource for
  // the per-species sourcing. scald was removed: verified sources show
  // Dondozo (its only previous holder) doesn't actually learn it in
  // Champions; liquidation replaces it below.
  { id: "flamethrower", name: "Flamethrower", type: "fire", category: "special", power: 90, accuracy: 100, pp: 15, provenance: src() },
  { id: "taunt", name: "Taunt", type: "dark", category: "status", power: null, accuracy: 100, pp: 20, provenance: src() },
  { id: "dragon-claw", name: "Dragon Claw", type: "dragon", category: "physical", power: 80, accuracy: 100, pp: 15, provenance: src() },
  { id: "swords-dance", name: "Swords Dance", type: "normal", category: "status", power: null, accuracy: null, pp: 20, provenance: src() },
  { id: "calm-mind", name: "Calm Mind", type: "psychic", category: "status", power: null, accuracy: null, pp: 20, provenance: src() },
  { id: "recover", name: "Recover", type: "normal", category: "status", power: null, accuracy: null, pp: 10, provenance: src() },
  { id: "liquidation", name: "Liquidation", type: "water", category: "physical", power: 85, accuracy: 100, pp: 10, provenance: src() },
  { id: "rest", name: "Rest", type: "psychic", category: "status", power: null, accuracy: null, pp: 10, provenance: src() },
  { id: "surf", name: "Surf", type: "water", category: "special", power: 90, accuracy: 100, pp: 15, provenance: src() },
];
