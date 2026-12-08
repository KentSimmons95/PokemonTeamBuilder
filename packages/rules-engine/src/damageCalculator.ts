import type { Ability, Move, PokemonType } from "@pokemon-champions/schemas";
import type { ComputedStats } from "./stats.js";
import { getEffectiveness, type TypeChart } from "./typeEffectiveness.js";

// Manual-only damage calculator (ARCHITECTURE.md §15 item 1): given a move
// and two already-statted combatants (computed stats, i.e. the output of
// calculateStats - this module doesn't know about StatAllocation/
// StatAlignment/base stats itself), returns a min-max damage range and
// %HP. Level is always 50 (Champions' fixed level, see stats.ts).
export type Weather = "none" | "sun" | "rain" | "sand" | "snow";
export type Terrain = "none" | "electric" | "grass" | "psychic" | "misty";

export interface DamageCombatant {
  types: readonly PokemonType[];
  ability?: Ability;
  stats: ComputedStats;
}

export interface DamageCalculatorOptions {
  weather?: Weather;
  terrain?: Terrain;
  isCriticalHit?: boolean;
}

export interface DamageResult {
  minDamage: number;
  maxDamage: number;
  minPercent: number;
  maxPercent: number;
  typeEffectivenessMultiplier: number;
}

const LEVEL = 50;
const LEVEL_FACTOR = Math.floor((2 * LEVEL) / 5 + 2);

// A Pokémon is "grounded" (affected by terrain) unless it's Flying-type or
// has Levitate specifically - deliberately not reusing the generic
// type-immunity-to-ground effect, since Earth Eater also grants that but
// (per Bulbapedia) doesn't make its holder ungrounded the way Levitate
// does; it only absorbs the move's damage.
function isGrounded(combatant: DamageCombatant): boolean {
  if (combatant.types.includes("flying")) return false;
  if (combatant.ability?.id === "levitate") return false;
  return true;
}

// Sand Force-style abilities: a flat power boost for moves of specific
// types while a specific weather is active (see AbilityEffectSchema's
// "weather-move-power-boost" kind).
function abilityWeatherPowerMultiplier(ability: Ability | undefined, weather: Weather, moveType: PokemonType): number {
  const effect = ability?.effects.find(
    (e) => e.kind === "weather-move-power-boost" && e.weather === weather && e.moveTypes.includes(moveType),
  );
  return effect?.kind === "weather-move-power-boost" ? effect.multiplier : 1;
}

function weatherPowerMultiplier(weather: Weather, moveType: PokemonType): number {
  if (weather === "sun") {
    if (moveType === "fire") return 1.5;
    if (moveType === "water") return 0.5;
  }
  if (weather === "rain") {
    if (moveType === "water") return 1.5;
    if (moveType === "fire") return 0.5;
  }
  return 1;
}

function terrainAttackerPowerMultiplier(terrain: Terrain, moveType: PokemonType, attackerGrounded: boolean): number {
  if (!attackerGrounded) return 1;
  if (terrain === "electric" && moveType === "electric") return 1.3;
  if (terrain === "grass" && moveType === "grass") return 1.3;
  if (terrain === "psychic" && moveType === "psychic") return 1.3;
  return 1;
}

// Misty Terrain halves Dragon-type damage against a grounded defender -
// the one terrain effect that modifies the defending side rather than
// boosting the attacker's own matching-type moves.
function terrainDefenderMultiplier(terrain: Terrain, moveType: PokemonType, defenderGrounded: boolean): number {
  if (terrain === "misty" && moveType === "dragon" && defenderGrounded) return 0.5;
  return 1;
}

// Sandstorm boosts Rock-types' Sp. Def by 1.5x; Snow boosts Ice-types'
// Def by 1.5x - applied to the defending stat itself, not as a damage
// modifier, matching how the mechanic actually works in-game.
function defenseStatWithWeatherBoost(
  weather: Weather,
  defenderTypes: readonly PokemonType[],
  category: "physical" | "special",
  baseDefenseStat: number,
): number {
  if (weather === "sand" && category === "special" && defenderTypes.includes("rock")) {
    return Math.floor(baseDefenseStat * 1.5);
  }
  if (weather === "snow" && category === "physical" && defenderTypes.includes("ice")) {
    return Math.floor(baseDefenseStat * 1.5);
  }
  return baseDefenseStat;
}

// Simplification, flagged rather than hidden: the real cartridge algorithm
// floors after each individual modifier stage (targets, weather, crit,
// random, STAB, type, burn, other, applied separately). This combines
// STAB/type/crit/terrain into one multiplier and floors once at the end,
// which can differ from the exact in-game value by at most ~1 HP in rare
// cases - acceptable for a planning tool, not meant to replace an exact
// cartridge-accurate calculator.
export function calculateDamage(
  move: Move,
  attacker: DamageCombatant,
  defender: DamageCombatant,
  typeChart: TypeChart,
  options: DamageCalculatorOptions = {},
): DamageResult | null {
  if (move.power === null || move.category === "status") return null;

  const { weather = "none", terrain = "none", isCriticalHit = false } = options;

  const typeEffectivenessMultiplier = getEffectiveness(
    move.type,
    defender.types,
    typeChart,
    defender.ability,
    attacker.ability,
  );
  if (typeEffectivenessMultiplier === 0) {
    return { minDamage: 0, maxDamage: 0, minPercent: 0, maxPercent: 0, typeEffectivenessMultiplier: 0 };
  }

  const attackStat = move.category === "physical" ? attacker.stats.attack : attacker.stats.specialAttack;
  const rawDefenseStat = move.category === "physical" ? defender.stats.defense : defender.stats.specialDefense;
  const defenseStat = defenseStatWithWeatherBoost(weather, defender.types, move.category, rawDefenseStat);

  const power =
    move.power *
    weatherPowerMultiplier(weather, move.type) *
    terrainAttackerPowerMultiplier(terrain, move.type, isGrounded(attacker)) *
    abilityWeatherPowerMultiplier(attacker.ability, weather, move.type);

  const rawBase = Math.floor(Math.floor((LEVEL_FACTOR * power * attackStat) / defenseStat) / 50) + 2;

  const stab = attacker.types.includes(move.type) ? 1.5 : 1;
  const critMultiplier = isCriticalHit ? 1.5 : 1;
  const terrainDefMultiplier = terrainDefenderMultiplier(terrain, move.type, isGrounded(defender));
  const modifier = stab * typeEffectivenessMultiplier * critMultiplier * terrainDefMultiplier;

  const minDamage = Math.max(1, Math.floor(rawBase * modifier * 0.85));
  const maxDamage = Math.max(1, Math.floor(rawBase * modifier * 1.0));

  const maxHp = defender.stats.hp;
  const minPercent = Math.round((minDamage / maxHp) * 1000) / 10;
  const maxPercent = Math.round((maxDamage / maxHp) * 1000) / 10;

  return { minDamage, maxDamage, minPercent, maxPercent, typeEffectivenessMultiplier };
}
