import type { Ability, Item, Move, PokemonType } from "@pokemon-champions/schemas";
import type { ComputedStats } from "./stats.js";
import { getEffectiveness, type TypeChart } from "./typeEffectiveness.js";

// Manual-only damage calculator (ARCHITECTURE.md §15 item 1): given a move
// and two already-statted combatants (computed stats, i.e. the output of
// calculateStats - this module doesn't know about StatAllocation/
// StatAlignment/base stats itself), returns a min-max damage range and
// %HP. Level is always 50 (Champions' fixed level, see stats.ts).
export type Weather = "none" | "sun" | "rain" | "sand" | "snow";
export type Terrain = "none" | "electric" | "grass" | "psychic" | "misty";

// The only stat stages this formula consumes - HP/Speed never feed the
// damage formula itself, so they're deliberately excluded (same "only
// model what's needed" rule the ability effects follow).
export type DamageRelevantStatKey = "attack" | "defense" | "specialAttack" | "specialDefense";

export interface DamageCombatant {
  types: readonly PokemonType[];
  ability?: Ability;
  item?: Item;
  // Which PokemonForm.pokemonId this combatant is - only needed to resolve
  // a species-gated item effect (Item.requiresPokemonId, e.g. Light Ball).
  // Combatants built without it simply never qualify for such an effect.
  pokemonId?: string;
  stats: ComputedStats;
  statStages?: Partial<Record<DamageRelevantStatKey, number>>;
}

export interface DamageCalculatorOptions {
  weather?: Weather;
  terrain?: Terrain;
  isCriticalHit?: boolean;
  // Manual UI input for Metronome's streak-dependent power scaling (20% per
  // consecutive use, capping at 100% i.e. 2x) - this calculator has no
  // turn-history state to derive a streak automatically, so the Calculator
  // screen asks the user directly instead. Defaults to 1 (no boost).
  metronomeBoostMultiplier?: number;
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

// UI-advisory only (see AbilityEffectSchema's "auto-weather" doc comment):
// names the weather a switch-in with this ability would set, for a
// Calculator screen to suggest as a toggle default. Not applied anywhere
// in calculateDamage itself - weather stays a manual, explicit option.
export function getAutoWeather(ability: Ability | undefined): Weather | null {
  const effect = ability?.effects.find((e) => e.kind === "auto-weather");
  return effect?.kind === "auto-weather" ? effect.weather : null;
}

// Huge Power/Pure Power: a flat multiplier on the holder's own stat,
// independent of any held item.
function abilityStatMultiplier(ability: Ability | undefined, stat: DamageRelevantStatKey): number {
  const effect = ability?.effects.find((e) => e.kind === "stat-multiplier" && e.stat === stat);
  return effect?.kind === "stat-multiplier" ? effect.multiplier : 1;
}

// Tough Claws: a flat power boost for moves that make physical contact.
function abilityContactPowerMultiplier(ability: Ability | undefined, makesContact: boolean): number {
  const effect = ability?.effects.find((e) => e.kind === "contact-move-power-boost");
  return effect?.kind === "contact-move-power-boost" && makesContact ? effect.multiplier : 1;
}

// Aerilate/Pixilate/Refrigerate: Normal-type moves become the named type
// and get a power boost. Only triggers when the move's own type is Normal
// (a Pokémon with Aerilate using a non-Normal move is unaffected).
function abilityTypeOverride(
  ability: Ability | undefined,
  moveType: PokemonType,
): { type: PokemonType; multiplier: number } | null {
  if (moveType !== "normal") return null;
  const effect = ability?.effects.find((e) => e.kind === "normal-type-override");
  return effect?.kind === "normal-type-override" ? { type: effect.toType, multiplier: effect.multiplier } : null;
}

// Light Ball and similar: an item's effects only apply while the holder is
// the one specific PokemonForm.pokemonId it names (null means
// unrestricted). Combatants built without a pokemonId simply never
// qualify for a species-gated item.
function activeItem(item: Item | undefined, pokemonId: string | undefined): Item | undefined {
  if (!item || item.requiresPokemonId === null) return item;
  return item.requiresPokemonId === pokemonId ? item : undefined;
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

// Real in-game stat-stage table (-6..+6), expressed as the same
// numerator/denominator the cartridge uses rather than a plain fraction,
// so the subsequent floor() matches cartridge integer division exactly.
function statStageFraction(stage: number): [numerator: number, denominator: number] {
  const clamped = Math.max(-6, Math.min(6, stage));
  return clamped >= 0 ? [2 + clamped, 2] : [2, 2 - clamped];
}

function statWithStage(stat: number, stage: number): number {
  const [numerator, denominator] = statStageFraction(stage);
  return Math.floor((stat * numerator) / denominator);
}

// Choice Band/Specs/Scarf, Assault Vest: a flat multiplier on one of the
// holder's own stats.
function itemStatMultiplier(item: Item | undefined, stat: DamageRelevantStatKey): number {
  const effect = item?.effects.find((e) => e.kind === "stat-multiplier" && e.stat === stat);
  return effect?.kind === "stat-multiplier" ? effect.multiplier : 1;
}

// Type-boosting items (Charcoal, Black Belt, ...), category-boosting items
// (Muscle Band, Wise Glasses), and Life Orb's unconditional all-moves boost
// - all fold into the move's power the same way ability power boosts do.
function itemPowerMultiplier(item: Item | undefined, moveType: PokemonType, category: "physical" | "special"): number {
  let multiplier = 1;
  for (const effect of item?.effects ?? []) {
    if (effect.kind === "move-type-power-boost" && effect.moveTypes.includes(moveType)) multiplier *= effect.multiplier;
    if (effect.kind === "move-category-power-boost" && effect.category === category) multiplier *= effect.multiplier;
    if (effect.kind === "all-moves-power-boost") multiplier *= effect.multiplier;
  }
  return multiplier;
}

// Expert Belt: only boosts moves that are already super-effective.
function itemSuperEffectiveMultiplier(item: Item | undefined, typeEffectivenessMultiplier: number): number {
  const effect = item?.effects.find((e) => e.kind === "super-effective-power-boost");
  return effect?.kind === "super-effective-power-boost" && typeEffectivenessMultiplier > 1 ? effect.multiplier : 1;
}

// Type-resist Berries: defender-side damage reduction against one specific
// incoming move type, gated on super-effectiveness for all but Chilan
// Berry (see ItemEffectSchema's "type-resist-berry" doc comment).
function itemTypeResistMultiplier(
  item: Item | undefined,
  moveType: PokemonType,
  typeEffectivenessMultiplier: number,
): number {
  const effect = item?.effects.find((e) => e.kind === "type-resist-berry" && e.type === moveType);
  if (effect?.kind !== "type-resist-berry") return 1;
  if (effect.requiresSuperEffective && typeEffectivenessMultiplier <= 1) return 1;
  return effect.multiplier;
}

// Simplification, flagged rather than hidden: the real cartridge algorithm
// floors after each individual modifier stage (targets, weather, crit,
// random, STAB, type, burn, other, applied separately). This combines
// STAB/type/crit/terrain/item-super-effective/type-resist-berry/Metronome
// into one multiplier and floors once at the end, which can differ from
// the exact in-game value by at most ~1 HP in rare cases - acceptable for
// a planning tool, not meant to replace an exact cartridge-accurate
// calculator. Also not modeled: the real crit rule that ignores stat-stage
// drops/boosts unfavorable to the attacker - a crit here still uses
// whatever stages were entered.
export function calculateDamage(
  move: Move,
  attacker: DamageCombatant,
  defender: DamageCombatant,
  typeChart: TypeChart,
  options: DamageCalculatorOptions = {},
): DamageResult | null {
  if (move.power === null || move.category === "status") return null;

  const { weather = "none", terrain = "none", isCriticalHit = false, metronomeBoostMultiplier = 1 } = options;

  const attackerItem = activeItem(attacker.item, attacker.pokemonId);
  const defenderItem = activeItem(defender.item, defender.pokemonId);

  // Aerilate/Pixilate/Refrigerate: a Normal-type move becomes the named
  // type for every purpose below (type effectiveness, STAB, weather/
  // terrain/item type-matching), not just its own power boost.
  const typeOverride = abilityTypeOverride(attacker.ability, move.type);
  const effectiveMoveType = typeOverride?.type ?? move.type;

  const typeEffectivenessMultiplier = getEffectiveness(
    effectiveMoveType,
    defender.types,
    typeChart,
    defender.ability,
    attacker.ability,
  );
  if (typeEffectivenessMultiplier === 0) {
    return { minDamage: 0, maxDamage: 0, minPercent: 0, maxPercent: 0, typeEffectivenessMultiplier: 0 };
  }

  const attackStatKey: DamageRelevantStatKey = move.category === "physical" ? "attack" : "specialAttack";
  const defenseStatKey: DamageRelevantStatKey = move.category === "physical" ? "defense" : "specialDefense";

  const attackStatStaged = statWithStage(attacker.stats[attackStatKey], attacker.statStages?.[attackStatKey] ?? 0);
  const attackStat = Math.floor(
    attackStatStaged *
      itemStatMultiplier(attackerItem, attackStatKey) *
      abilityStatMultiplier(attacker.ability, attackStatKey),
  );

  const defenseStatStaged = statWithStage(defender.stats[defenseStatKey], defender.statStages?.[defenseStatKey] ?? 0);
  const defenseStatWithItem = Math.floor(
    defenseStatStaged *
      itemStatMultiplier(defenderItem, defenseStatKey) *
      abilityStatMultiplier(defender.ability, defenseStatKey),
  );
  const defenseStat = defenseStatWithWeatherBoost(weather, defender.types, move.category, defenseStatWithItem);

  const power =
    move.power *
    weatherPowerMultiplier(weather, effectiveMoveType) *
    terrainAttackerPowerMultiplier(terrain, effectiveMoveType, isGrounded(attacker)) *
    abilityWeatherPowerMultiplier(attacker.ability, weather, effectiveMoveType) *
    abilityContactPowerMultiplier(attacker.ability, move.makesContact) *
    (typeOverride?.multiplier ?? 1) *
    itemPowerMultiplier(attackerItem, effectiveMoveType, move.category) *
    metronomeBoostMultiplier;

  const rawBase = Math.floor(Math.floor((LEVEL_FACTOR * power * attackStat) / defenseStat) / 50) + 2;

  const stab = attacker.types.includes(effectiveMoveType) ? 1.5 : 1;
  const critMultiplier = isCriticalHit ? 1.5 : 1;
  const terrainDefMultiplier = terrainDefenderMultiplier(terrain, effectiveMoveType, isGrounded(defender));
  const modifier =
    stab *
    typeEffectivenessMultiplier *
    critMultiplier *
    terrainDefMultiplier *
    itemSuperEffectiveMultiplier(attackerItem, typeEffectivenessMultiplier) *
    itemTypeResistMultiplier(defenderItem, effectiveMoveType, typeEffectivenessMultiplier);

  const minDamage = Math.max(1, Math.floor(rawBase * modifier * 0.85));
  const maxDamage = Math.max(1, Math.floor(rawBase * modifier * 1.0));

  const maxHp = defender.stats.hp;
  const minPercent = Math.round((minDamage / maxHp) * 1000) / 10;
  const maxPercent = Math.round((maxDamage / maxHp) * 1000) / 10;

  return { minDamage, maxDamage, minPercent, maxPercent, typeEffectivenessMultiplier };
}
