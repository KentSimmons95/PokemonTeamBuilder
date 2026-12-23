import { Field, Generations, Move as CalcMove, Pokemon as CalcPokemon } from "./vendor/smogon-calc/dist/index.js";
// Deliberately NOT importing `calculate` from `./dist/index.js`: that file's
// own top-level wrapper has a documented upstream bug (its own comment:
// "exporting calculate below tramples A.calculate, this ends up infinitely
// calling itself ... this is obviously kludge, use a bundler kids") that
// relies on a module-load-order quirk which doesn't hold under plain CJS
// `require()` - confirmed by running it, which stack-overflows calling
// itself. `calc.js` is the real, unwrapped dispatcher the kludge was meant
// to delegate to.
import { calculate } from "./vendor/smogon-calc/dist/calc.js";
import type { RawDesc } from "./vendor/smogon-calc/dist/desc.js";
import type { Move, PokemonType } from "@pokemon-champions/schemas";
import { activeItem } from "./itemGating.js";
import type { ComputedStats } from "./stats.js";
import type { DamageCalculatorOptions, DamageCombatant, Screens, StatusCondition } from "./damageCalculator.js";

// The Champions pseudo-generation (@smogon/calc's `gen.num === 0`) - see
// ARCHITECTURE.md's integration entry for how this was verified: its own
// `calcStatChampions` formula is identical to ours (packages/rules-engine/
// src/stats.ts's calculateStat) at level 50, and `calculateChampions()`
// already runs `checkEntryBoostAbilities`/`checkIntimidate`/etc.
// automatically for every call, which is what makes abilities like Special
// Order and Intimidate "just work" without any custom code here.
const GEN0 = Generations.get(0);

const TYPE_NAME: Record<PokemonType, string> = {
  normal: "Normal",
  fire: "Fire",
  water: "Water",
  electric: "Electric",
  grass: "Grass",
  ice: "Ice",
  fighting: "Fighting",
  poison: "Poison",
  ground: "Ground",
  flying: "Flying",
  psychic: "Psychic",
  bug: "Bug",
  rock: "Rock",
  ghost: "Ghost",
  dragon: "Dragon",
  dark: "Dark",
  steel: "Steel",
  fairy: "Fairy",
};

// @smogon/calc's own StatusName ids (Pokémon Showdown's convention), mapped
// from this project's own StatusCondition (see damageCalculator.ts).
const STATUS_NAME: Record<StatusCondition, "" | "brn" | "par" | "psn" | "tox" | "slp" | "frz"> = {
  none: "",
  burn: "brn",
  paralysis: "par",
  poison: "psn",
  "badly-poisoned": "tox",
  sleep: "slp",
  frozen: "frz",
};

// @smogon/calc's `calculate()` always clones attacker/defender/move/field
// before handing them to `calculateChampions()` (calc/src/calc.ts:
// `MECHANICS[gen.num](gen, attacker.clone(), ...)`), and `Pokemon.clone()`/
// `Move.clone()` RE-DERIVE `rawStats`/`stats`/`types` (Pokemon) and `bp`/
// `type`/`category`/`flags` (Move) from `species`/`overrides` + `evs`/
// `nature` every time - they do NOT copy whatever a caller directly
// assigned to those fields after construction. This was verified by
// actually running it (see ARCHITECTURE.md): directly overwriting
// `.rawStats`/`.stats` post-construction has ZERO effect on `calculate()`'s
// output. So every field we need to guarantee must go through the
// constructor's `overrides` (types/baseStats/abilities/weightkg for
// Pokemon; basePower/type/category/flags for Move) - never a
// post-construction field assignment.
function championsStatOverrides(stats: ComputedStats): { hp: number; atk: number; def: number; spa: number; spd: number; spe: number } {
  // `calcStatChampions` only ever reads `base + sp` as a single summed
  // quantity (confirmed by reading calc/src/stats.ts - `base` is never used
  // on its own except a `base === 1` Shedinja-HP special case that's
  // irrelevant here since Dynamax, the only thing that reads
  // `species.baseStats` directly elsewhere, isn't a Champions mechanic).
  // So rather than threading real base stats/Stat Points/nature through
  // this project's public DamageCombatant API (a breaking change), we
  // algebraically invert our own already-computed ComputedStats back into
  // `baseStats: 0` + `evs.X = ourStat - 20` (`- 75` for HP), passing no
  // `nature` (defaults to neutral, multiplier 1 - no lossy floor or
  // nature-name-matching involved). Verified empirically to reconstruct
  // `rawStats` bit-for-bit identical to the input ComputedStats, including
  // through `.clone()`.
  return {
    hp: stats.hp - 75,
    atk: stats.attack - 20,
    def: stats.defense - 20,
    spa: stats.specialAttack - 20,
    spd: stats.specialDefense - 20,
    spe: stats.speed - 20,
  };
}

// A few of the engine's own ability/item checks key off the Pokémon's
// display *name* directly (e.g. Light Ball requires `name.includes
// ('Pikachu')`; several Ogerpon forms require `named('Ogerpon-Teal-Tera')`
// etc.) rather than a separate species-id field - our own pokemonId
// convention is a lowercase kebab-case id (e.g. "pikachu",
// "charizard-mega-x"). Title-casing each hyphen-segment reproduces the
// engine's own display-name convention closely enough to satisfy those
// checks, without this project adopting kebab-case as its own display
// format anywhere else.
function pokemonIdToDisplayName(pokemonId: string | undefined): string {
  if (!pokemonId) return "Combatant";
  return pokemonId
    .split("-")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join("-");
}

function buildPokemon(combatant: DamageCombatant, status: StatusCondition): CalcPokemon {
  const types = combatant.types.map((type) => TYPE_NAME[type]);
  const abilityName = combatant.ability?.name;
  // Resolve species-gated items (Light Ball) via our own already-verified
  // pokemonId logic rather than the vendored engine's own name-based gating
  // (it checks the bundled species *display name*, e.g. "Pikachu", which
  // doesn't match our lowercase-kebab pokemonId convention - see
  // itemGating.ts).
  const itemName = activeItem(combatant.item, combatant.pokemonId)?.name;
  const stages = combatant.statStages ?? {};

  return new CalcPokemon(GEN0, pokemonIdToDisplayName(combatant.pokemonId), {
    // `overrides` is typed against @smogon/calc's own internal (branded)
    // Specie shape, since it's meant for overriding one bundled dex entry's
    // fields - we intentionally supply our own verified names here instead
    // of anything from their bundled dex (see championsStatOverrides' doc
    // comment and ARCHITECTURE.md), so a cast at this exact adapter
    // boundary is correct, not a type-safety shortcut.
    overrides: {
      types,
      baseStats: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
      abilities: abilityName ? [abilityName] : [],
      weightkg: 1,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any,
    ability: abilityName,
    abilityOn: combatant.abilityActive ?? false,
    item: itemName,
    status: STATUS_NAME[status],
    // Plain constructor option, copied verbatim by Pokemon.clone() (unlike
    // rawStats/stats/types - see the big comment above) - safe to pass
    // directly. Needed for Multiscale's native full-HP check and this
    // project's own Sturdy/Disguise survival overrides (customAbilityExtensions.ts).
    curHP: combatant.currentHp,
    evs: championsStatOverrides(combatant.stats),
    boosts: {
      atk: stages.attack ?? 0,
      def: stages.defense ?? 0,
      spa: stages.specialAttack ?? 0,
      spd: stages.specialDefense ?? 0,
      spe: 0,
    },
  });
}

function buildMove(
  move: Move,
  options: DamageCalculatorOptions,
): CalcMove {
  const { isCriticalHit = false, isSpreadMove = false, metronomeBoostMultiplier = 1 } = options;
  // Our own metronomeBoostMultiplier is a direct 1.0-2.0 multiplier (20% per
  // consecutive use, capping at +100%); @smogon/calc instead takes a
  // "timesUsedWithMetronome" count and derives the same 20%-per-use/cap-at-5
  // boost itself - convert back to that count so the native mechanic (not a
  // second, competing power multiplication) is what actually applies.
  const timesUsedWithMetronome = Math.max(0, Math.min(5, Math.round((metronomeBoostMultiplier - 1) / 0.2)));

  return new CalcMove(GEN0, move.name, {
    overrides: {
      basePower: move.power ?? 0,
      type: TYPE_NAME[move.type] as never,
      category: move.category === "physical" ? "Physical" : move.category === "special" ? "Special" : "Status",
      // `flags` deep-merges with the engine's own bundled move data (if the
      // move name resolves there) rather than replacing it wholesale -
      // `extend(true, ...)` in the vendored util.ts is a recursive merge,
      // confirmed by reading it - so this only overrides `contact` (our own
      // verified field) while bite/sound/punch/pulse/bullet/slicing/wind
      // flags still come through correctly for any move the engine
      // recognizes, satisfying Strong Jaw/Iron Fist/Mega Launcher/Punk
      // Rock/Sharpness-style checks without this project backfilling those
      // flags into its own Move schema.
      flags: { contact: move.makesContact ? 1 : 0 },
      // Deliberately forces exactly 1 hit, discarding whatever
      // multihit/multiaccuracy data the bundled move lookup has (e.g. Bullet
      // Seed resolves to 2-5 hits otherwise, returning a nested number[][]
      // this adapter isn't built to unpack). This calculator computes one
      // hit per call by design (see hitNumber's doc comment on
      // DamageCalculatorOptions) - full multihit summation is Skill Link
      // territory, tracked "unsupported" in abilityCoverage.ts, not built
      // this pass. A caller wanting per-hit numbers for a multihit move
      // already has the manual hitNumber pattern (see the Sturdy tests).
      multihit: 1,
      // This project's own API represents "did this hit strike more than
      // one target" as a manual per-hit toggle (no move-target metadata
      // exists in our Move schema) - force the engine's own spread-move
      // power cut via `target` to match that toggle rather than relying on
      // its bundled move data's own (possibly absent) target field.
      target: isSpreadMove ? "allAdjacentFoes" : "normal",
    },
    isCrit: isCriticalHit,
    timesUsedWithMetronome,
  });
}

function buildField(attacker: DamageCombatant, defender: DamageCombatant, options: DamageCalculatorOptions): Field {
  const { weather = "none", terrain = "none", screens = "none", attackerFireBoostActive = false } = options;
  return new Field({
    // Regulation M-D is a doubles format (see damageCalculator.ts's own
    // DOUBLES_SCREEN_MULTIPLIER comment) - @smogon/calc's own screen
    // multiplier already differs by gameType the same way, so this reproduces
    // that distinction natively instead of a hand-rolled constant.
    gameType: "Doubles",
    weather: weather === "none" ? undefined : WEATHER_NAME[weather],
    terrain: terrain === "none" ? undefined : TERRAIN_NAME[terrain],
    attackerSide: {
      // Flash Fire's persisted boost is keyed off this Side flag, never the
      // current ability name (see ARCHITECTURE.md) - that's exactly what
      // lets it survive a Mega Evolution species/ability swap.
      isFireBoost: attackerFireBoostActive,
    },
    // Friend Guard reduces damage TAKEN by the holder's ally - the engine
    // only ever reads defenderSide.isFriendGuard (confirmed by reading
    // calculateFinalModsChampions), so it's the defender's own allyAbility
    // that's relevant here, not the attacker's.
    defenderSide: {
      ...screensToSide(screens),
      isFriendGuard: defender.allyAbility?.id === "friend-guard",
    },
  });
}

const WEATHER_NAME: Record<Exclude<DamageCalculatorOptions["weather"], "none" | undefined>, "Sun" | "Rain" | "Sand" | "Snow"> = {
  sun: "Sun",
  rain: "Rain",
  sand: "Sand",
  snow: "Snow",
};

const TERRAIN_NAME: Record<Exclude<DamageCalculatorOptions["terrain"], "none" | undefined>, "Electric" | "Grassy" | "Psychic" | "Misty"> = {
  electric: "Electric",
  grass: "Grassy",
  psychic: "Psychic",
  misty: "Misty",
};

function screensToSide(screens: Screens): { isReflect?: boolean; isLightScreen?: boolean; isAuroraVeil?: boolean } {
  if (screens === "reflect") return { isReflect: true };
  if (screens === "light-screen") return { isLightScreen: true };
  if (screens === "aurora-veil") return { isAuroraVeil: true };
  return {};
}

export interface ChampionsEngineResult {
  // All 16 discrete 0.85-1.00 damage rolls, ascending. A move with no power
  // (status moves) is never passed here - callers filter that case first.
  rolls: number[];
  // Human-readable modifier lines built directly from the engine's own
  // typed RawDesc fields (never from fullDesc() string-parsing, per the
  // task's explicit requirement) - see describeRawDesc below.
  breakdown: string[];
}

// Runs a single hit through @smogon/calc's real Champions engine
// (calc/src/mechanics/champions.ts via `calculate(0, ...)`) and returns its
// 16-roll damage distribution. This is the one place in the whole package
// that imports @smogon/calc - everything else keeps going through
// damageCalculator.ts's existing public API.
export function calculateChampionsDamage(
  move: Move,
  attacker: DamageCombatant,
  defender: DamageCombatant,
  options: DamageCalculatorOptions,
): ChampionsEngineResult {
  const attackerStatus = options.attackerStatus ?? "none";
  const defenderStatus = options.defenderStatus ?? "none";
  const calcAttacker = buildPokemon(attacker, attackerStatus);
  const calcDefender = buildPokemon(defender, defenderStatus);
  const calcMove = buildMove(move, options);
  const field = buildField(attacker, defender, options);

  const result = calculate(GEN0, calcAttacker, calcDefender, calcMove, field);
  return { rolls: extractSingleHitRolls(result.damage), breakdown: describeRawDesc(result.rawDesc) };
}

// Builds plain-English modifier lines directly from the engine's own typed
// RawDesc object (see vendor/smogon-calc/desc.ts - the same struct
// fullDesc()/display() builds its sentence from) rather than calling
// fullDesc() and parsing its output, per this project's explicit
// requirement to prefer structured result metadata. Each line only appears
// when the corresponding field is actually set, i.e. the modifier actually
// fired for this specific hit - not just because the ability/item was
// selected.
function describeRawDesc(desc: RawDesc): string[] {
  const lines: string[] = [];
  if (desc.isCritical) lines.push("Critical hit (×1.5 damage, ignores unfavorable stat stages).");
  if (desc.isBurned) lines.push("Burn halves physical damage.");
  if (desc.isProtected) lines.push("Protect reduced this hit to 1/4 damage (the attacker's ability bypasses Protect).");
  if (desc.isReflect) lines.push("Reflect reduces physical damage.");
  if (desc.isLightScreen) lines.push("Light Screen reduces special damage.");
  if (desc.isAuroraVeil) lines.push("Aurora Veil reduces damage.");
  if (desc.isFriendGuard) lines.push("Friend Guard (defender's ally) reduces damage.");
  if (desc.isFireBoost) lines.push("Flash Fire's Fire Boost increases this Fire-type move's power.");
  if (desc.isCharge) lines.push("Charge doubles this Electric-type move's power.");
  if (desc.isHelpingHand) lines.push("Helping Hand boosts power.");
  if (desc.isSteelySpiritAttacker) lines.push("Steely Spirit boosts this Steel-type move's power.");
  if (desc.isPowerTrickAttacker) lines.push("Power Trick swaps the attacker's Attack and Defense.");
  if (desc.isPowerTrickDefender) lines.push("Power Trick swaps the defender's Attack and Defense.");
  if (desc.isFlowerGiftAttacker) lines.push("Flower Gift boosts the attacker's stats in Sun.");
  if (desc.isFlowerGiftDefender) lines.push("Flower Gift boosts the defender's stats in Sun.");
  if (desc.isBeadsOfRuin) lines.push("Beads of Ruin lowers Sp. Def.");
  if (desc.isSwordOfRuin) lines.push("Sword of Ruin lowers Defense.");
  if (desc.isTabletsOfRuin) lines.push("Tablets of Ruin lowers Attack.");
  if (desc.isVesselOfRuin) lines.push("Vessel of Ruin lowers Sp. Atk.");
  if (desc.rivalry) lines.push(`Rivalry ${desc.rivalry === "buffed" ? "boosts" : "reduces"} damage (gender match/mismatch).`);
  // Set by the engine for moves whose type depends on field/ability state
  // (Weather Ball, Terrain Pulse, Mega Sol's Fire-type override, etc.) -
  // this project's own typeEffectivenessMultiplier display field uses the
  // move's static listed type, so it can be misleading for exactly these
  // moves (confirmed by this project's own "Mega Sol during rain" test -
  // the type EFFECTIVENESS used to compute damage is always correct, since
  // that comes from the real engine either way, but the separate display
  // number can disagree with it for a type-converting move). This line is
  // the authoritative fix: it names the real type actually used.
  if (desc.moveType) lines.push(`Effective move type for this hit: ${desc.moveType}.`);
  if (desc.weather) lines.push(`${desc.weather} is active.`);
  if (desc.terrain) lines.push(`${desc.terrain} Terrain is active.`);
  if (desc.attackerAbility) lines.push(`Attacker's ${desc.attackerAbility} affected this calculation.`);
  if (desc.defenderAbility) lines.push(`Defender's ${desc.defenderAbility} affected this calculation.`);
  if (desc.attackerItem) lines.push(`Attacker's ${desc.attackerItem} affected this calculation.`);
  if (desc.defenderItem) lines.push(`Defender's ${desc.defenderItem} affected this calculation.`);
  if (desc.attackBoost) lines.push(`Attacker's Attack/Sp. Atk stage: ${desc.attackBoost > 0 ? "+" : ""}${desc.attackBoost}.`);
  if (desc.defenseBoost) lines.push(`Defender's Defense/Sp. Def stage: ${desc.defenseBoost > 0 ? "+" : ""}${desc.defenseBoost}.`);
  if (desc.hits && desc.hits > 1) lines.push(`This move hits ${desc.hits} times.`);
  if (desc.alliesFainted) lines.push(`${desc.alliesFainted} fainted ally/allies boosted this hit's power (Supreme Overlord-style scaling).`);
  return lines;
}

// `Result.damage` isn't always a flat 16-roll array:
// - A plain `number` for fixed-damage moves (Seismic Toss, Final Gambit,
//   etc. - see handleFixedDamageMoves in the vendored util.ts).
// - A nested `number[][]` for Parental Bond (`[mainHitRolls,
//   childHitRolls]`, confirmed by reading calculateChampions - Parental
//   Bond is in this project's ability roster) or a multi-turn move's own
//   per-turn damage matrix.
// This calculator computes exactly one hit per call by design (same
// philosophy as the manual hitNumber input) - the nested case takes only
// the first sub-array (the main hit) and discards the rest, rather than
// summing or otherwise guessing how to combine them.
function extractSingleHitRolls(damage: number | number[] | number[][]): number[] {
  if (typeof damage === "number") return new Array(16).fill(damage);
  const first = Array.isArray(damage[0]) ? (damage[0] as number[]) : (damage as number[]);
  return first.length === 16 ? first : Array.from({ length: 16 }, (_, i) => first[Math.floor((i / 16) * first.length)]);
}
