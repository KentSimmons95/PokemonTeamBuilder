import type { Ability, Item, Move, PokemonType } from "@pokemon-champions/schemas";
import { calculateChampionsDamage } from "./championsEngine.js";
import { applyDisguiseSurvival, applySturdySurvival, isHitBlockedBySubstitute } from "./customAbilityExtensions.js";
import { activeItem } from "./itemGating.js";
import type { ComputedStats } from "./stats.js";
import { getEffectiveness, type TypeChart } from "./typeEffectiveness.js";

// Manual-only damage calculator (ARCHITECTURE.md §15 item 1): given a move
// and two already-statted combatants (computed stats, i.e. the output of
// calculateStats - this module doesn't know about StatAllocation/
// StatAlignment/base stats itself), returns a min-max damage range and
// %HP. Level is always 50 (Champions' fixed level, see stats.ts).
export type Weather = "none" | "sun" | "rain" | "sand" | "snow";
export type Terrain = "none" | "electric" | "grass" | "psychic" | "misty";
// Aurora Veil halves both categories at once and can't be up alongside
// Reflect/Light Screen (it requires Hail/Snow and replaces the need for
// either) - modeled as one mutually-exclusive selector rather than three
// independent booleans, matching how a real defending side is actually
// limited to at most one of these three at a time.
export type Screens = "none" | "reflect" | "light-screen" | "aurora-veil";

// A manual "my attacker currently has status X" toggle - this project has
// no turn-based status-infliction/cure mechanic (see AbilityEffectSchema's
// header comment), so the user states it directly, same spirit as
// isCriticalHit/isSpreadMove. "badly-poisoned" (Toxic) is its own value
// since some future mechanic could care about the distinction, but nothing
// in this calculator currently treats it differently from "poison".
export type StatusCondition = "none" | "burn" | "paralysis" | "poison" | "badly-poisoned" | "sleep" | "frozen";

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
  // This combatant's current HP, if different from full (stats.hp). Needed
  // for Sturdy/Disguise's survival-override checks (customAbilityExtensions.ts)
  // - Sturdy only protects from exactly full HP. Defaults to stats.hp (full)
  // when omitted, matching this project's "manual per-hit toggle" philosophy
  // (same spirit as attackerStatus) rather than tracking HP across turns.
  currentHp?: number;
  // Whether this combatant currently has a Substitute up - feeds Stalwart's
  // v1.3.0 substitute-bypass clause (customAbilityExtensions.ts). Defaults
  // to false. This project doesn't model Substitute's own separate HP pool
  // or breaking it - only whether the current hit is blocked by it.
  hasSubstitute?: boolean;
  // Whether this combatant's Disguise hasn't been used yet this battle.
  // Defaults to true (the natural start-of-battle state) since this project
  // has no battle-long state to track "already triggered" automatically -
  // same manual-toggle philosophy as currentHp/hasSubstitute above.
  disguiseIntact?: boolean;
  // Whether this combatant's own ability is currently "on" - the vendored
  // engine's own manual-override field for conditionally-triggered
  // abilities it otherwise has no way to know about from a single static
  // snapshot (Intimidate, Slow Start, Stakeout, Unburden, etc. all gate on
  // this). A Pokemon only ever has one active ability, so one boolean is
  // unambiguous; which ability (if any) actually needs this control shown
  // in the UI is a presentation concern driven by abilityCoverage.ts, not a
  // data-shape one. Defaults to false.
  abilityActive?: boolean;
  // The ability of this combatant's doubles partner, if relevant - the
  // only ability this project's roster has that cares (Friend Guard, see
  // abilityCoverage.ts) reduces damage taken by its holder's ally, not a
  // full doubles-partner model. Defaults to none.
  allyAbility?: Ability;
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
  // Defender-side screen in effect, if any. Defaults to "none".
  screens?: Screens;
  // Whether this particular hit struck more than one target this turn -
  // this project's format is Regulation M-D doubles (ARCHITECTURE.md §9),
  // where spread moves take a flat power cut when they do. A stateless
  // per-hit toggle, same shape as isCriticalHit - this calculator has no
  // concept of "how many targets" a move actually has.
  isSpreadMove?: boolean;
  // The attacker's current status condition, if any. Burn halves physical
  // damage (not the Attack stat applied elsewhere; it's its own stage in
  // the real formula, see the simplification note below) unless the
  // attacker's ability has "ignore-burn-attack-drop" (Guts). Any status
  // (not just burn) can also trigger an ability's "status-stat-boost"
  // (Guts again: Attack x1.5). Defaults to "none".
  attackerStatus?: StatusCondition;
  // The defender's current status condition, if any - symmetric with
  // attackerStatus above. Needed for defender-side status-dependent
  // abilities the vendored engine already models natively (e.g. Marvel
  // Scale boosts Defense while its holder has any status). Defaults to
  // "none".
  defenderStatus?: StatusCondition;
  // Whether the attacker's Flash Fire boost is currently active. Champions'
  // v1.3.0 patch made this an explicit persistent "Fire Boost" status that
  // survives Mega Evolution (confirmed native - see abilityCoverage.ts and
  // ARCHITECTURE.md: the vendored engine keys this off a Field.Side flag,
  // never off the current ability name, so it's naturally unaffected by a
  // later species/ability change). A manual toggle, same spirit as
  // attackerStatus, since this project has no turn simulation to detect
  // "was this attacker hit by a Fire move earlier this battle" on its own.
  // Defaults to false.
  attackerFireBoostActive?: boolean;
  // Which hit of a multi-hit attack sequence this is, 1-indexed. Defaults
  // to 1. This project doesn't simulate a full multi-hit sequence (that's
  // Skill Link/multihit-move territory, tracked as "unsupported" in
  // abilityCoverage.ts) - this is a narrow, deliberately manual input, same
  // spirit as isCriticalHit, that exists specifically so Sturdy's survival
  // check can be asked "what would hit #2 against an already-full-HP-only
  // Sturdy target do" without building full multihit support.
  hitNumber?: number;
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

// Guts: a flat multiplier on the holder's own stat, but only while affected
// by any status condition (unlike abilityStatMultiplier above, which is
// unconditional).
function abilityStatusStatMultiplier(ability: Ability | undefined, stat: DamageRelevantStatKey, hasStatus: boolean): number {
  if (!hasStatus) return 1;
  const effect = ability?.effects.find((e) => e.kind === "status-stat-boost" && e.stat === stat);
  return effect?.kind === "status-stat-boost" ? effect.multiplier : 1;
}

// Guts: the holder's own burn doesn't halve its physical damage the way it
// normally would.
function abilityIgnoresBurnAttackDrop(ability: Ability | undefined): boolean {
  return ability?.effects.some((e) => e.kind === "ignore-burn-attack-drop") ?? false;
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

// Real cartridge value for a doubles-format screen (2732/4096 ≈ 0.667) -
// this project's format is Regulation M-D doubles (ARCHITECTURE.md §9), not
// the singles-format 0.5x value most calculators default to. Critical hits
// ignore screens entirely.
const DOUBLES_SCREEN_MULTIPLIER = 2732 / 4096;

function screensMultiplier(screens: Screens, category: Move["category"], isCriticalHit: boolean): number {
  if (isCriticalHit) return 1;
  if (screens === "aurora-veil") return DOUBLES_SCREEN_MULTIPLIER;
  if (screens === "reflect" && category === "physical") return DOUBLES_SCREEN_MULTIPLIER;
  if (screens === "light-screen" && category === "special") return DOUBLES_SCREEN_MULTIPLIER;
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

interface RawDamageCalc {
  rawBase: number;
  modifier: number;
  typeEffectivenessMultiplier: number;
  isImmune: boolean;
}

// Simplification, flagged rather than hidden: the real cartridge algorithm
// floors after each individual modifier stage (targets, weather, crit,
// random, STAB, type, burn, other, applied separately). This combines
// STAB/type/crit/terrain/item-super-effective/type-resist-berry/Metronome/
// screens/burn into one multiplier and floors once at the end, which can
// differ from the exact in-game value by at most ~1 HP in rare cases -
// acceptable for a planning tool, not meant to replace an exact
// cartridge-accurate calculator.
//
// Shared by calculateDamage and getDamageRolls - both apply the 0.85-1.00
// random factor to the same rawBase/modifier, just at a different grain
// (two endpoints vs. all 16 steps), so the derivation lives here once.
function calculateRawDamage(
  move: Move,
  attacker: DamageCombatant,
  defender: DamageCombatant,
  typeChart: TypeChart,
  options: DamageCalculatorOptions,
): RawDamageCalc | null {
  if (move.power === null || move.category === "status") return null;

  const {
    weather = "none",
    terrain = "none",
    isCriticalHit = false,
    metronomeBoostMultiplier = 1,
    screens = "none",
    isSpreadMove = false,
    attackerStatus = "none",
  } = options;
  const attackerHasStatus = attackerStatus !== "none";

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
    return { rawBase: 0, modifier: 0, typeEffectivenessMultiplier: 0, isImmune: true };
  }

  const attackStatKey: DamageRelevantStatKey = move.category === "physical" ? "attack" : "specialAttack";
  const defenseStatKey: DamageRelevantStatKey = move.category === "physical" ? "defense" : "specialDefense";

  // Exact crit rule: a critical hit ignores stat-stage changes unfavorable
  // to the attacker - a lowered attacking stat is treated as unboosted
  // (never below stage 0), and a raised defending stat is treated as
  // unboosted (never above stage 0). Boosts that favor the attacker (a
  // raised attack, or an already-lowered defense) still apply normally.
  const attackerStage = attacker.statStages?.[attackStatKey] ?? 0;
  const effectiveAttackerStage = isCriticalHit ? Math.max(0, attackerStage) : attackerStage;
  const attackStatStaged = statWithStage(attacker.stats[attackStatKey], effectiveAttackerStage);
  const attackStat = Math.floor(
    attackStatStaged *
      itemStatMultiplier(attackerItem, attackStatKey) *
      abilityStatMultiplier(attacker.ability, attackStatKey) *
      abilityStatusStatMultiplier(attacker.ability, attackStatKey, attackerHasStatus),
  );

  const defenderStage = defender.statStages?.[defenseStatKey] ?? 0;
  const effectiveDefenderStage = isCriticalHit ? Math.min(0, defenderStage) : defenderStage;
  const defenseStatStaged = statWithStage(defender.stats[defenseStatKey], effectiveDefenderStage);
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
    metronomeBoostMultiplier *
    (isSpreadMove ? 0.75 : 1);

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
    itemTypeResistMultiplier(defenderItem, effectiveMoveType, typeEffectivenessMultiplier) *
    screensMultiplier(screens, move.category, isCriticalHit) *
    (attackerStatus === "burn" && move.category === "physical" && !abilityIgnoresBurnAttackDrop(attacker.ability) ? 0.5 : 1);

  return { rawBase, modifier, typeEffectivenessMultiplier, isImmune: false };
}

// Immunity and the display-only typeEffectivenessMultiplier still go
// through this project's own ability-aware getEffectiveness (see
// calculateRawDamage above) - the actual damage math below delegates to
// @smogon/calc's real Champions engine (championsEngine.ts) rather than
// this file's own formula, since that engine already implements the
// correct per-stage-floored cartridge algorithm (see ARCHITECTURE.md for
// why the two can differ from this file's old single-floor simplification
// by up to ~1 HP, and why the engine's number is the one to trust now).
function getDamageRollsOrNull(
  move: Move,
  attacker: DamageCombatant,
  defender: DamageCombatant,
  typeChart: TypeChart,
  options: DamageCalculatorOptions,
): { rolls: number[]; typeEffectivenessMultiplier: number } | null {
  const raw = calculateRawDamage(move, attacker, defender, typeChart, options);
  if (raw === null) return null;
  if (raw.isImmune) return { rolls: new Array(16).fill(0), typeEffectivenessMultiplier: 0 };

  // Stalwart/Substitute: a pre-step deciding whether the hit reaches the
  // real Pokemon at all, run BEFORE the real calculation (not a correction
  // applied to its result) - see customAbilityExtensions.ts.
  if (isHitBlockedBySubstitute(attacker, defender)) {
    return { rolls: new Array(16).fill(0), typeEffectivenessMultiplier: raw.typeEffectivenessMultiplier };
  }

  const { rolls } = calculateChampionsDamage(move, attacker, defender, options);
  const hitNumber = options.hitNumber ?? 1;
  const sturdyRolls = applySturdySurvival(rolls, attacker, defender, hitNumber);
  const finalRolls = applyDisguiseSurvival(sturdyRolls, attacker, defender);
  return { rolls: finalRolls, typeEffectivenessMultiplier: raw.typeEffectivenessMultiplier };
}

export function calculateDamage(
  move: Move,
  attacker: DamageCombatant,
  defender: DamageCombatant,
  typeChart: TypeChart,
  options: DamageCalculatorOptions = {},
): DamageResult | null {
  const result = getDamageRollsOrNull(move, attacker, defender, typeChart, options);
  if (result === null) return null;

  const { rolls, typeEffectivenessMultiplier } = result;
  const minDamage = rolls[0];
  const maxDamage = rolls[rolls.length - 1];

  const maxHp = defender.stats.hp;
  const minPercent = Math.round((minDamage / maxHp) * 1000) / 10;
  const maxPercent = Math.round((maxDamage / maxHp) * 1000) / 10;

  return { minDamage, maxDamage, minPercent, maxPercent, typeEffectivenessMultiplier };
}

// The real cartridge applies one of 16 discrete random factors (0.85, 0.86,
// ..., 1.00) rather than a continuous range - calculateDamage only surfaces
// the two endpoints (min/max), but KO-chance math (see koChance.ts) needs
// the full discrete distribution. Mirrors calculateDamage's null/immunity
// handling exactly, and roll 0 / roll 15 equal its minDamage/maxDamage.
export function getDamageRolls(
  move: Move,
  attacker: DamageCombatant,
  defender: DamageCombatant,
  typeChart: TypeChart,
  options: DamageCalculatorOptions = {},
): number[] | null {
  const result = getDamageRollsOrNull(move, attacker, defender, typeChart, options);
  return result === null ? null : result.rolls;
}
