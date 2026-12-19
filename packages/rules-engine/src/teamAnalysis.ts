import {
  ALL_POKEMON_TYPES,
  type Ability,
  type Item,
  type Move,
  type PokemonForm,
  type PokemonType,
  type StatAlignment,
  type Team,
} from "@pokemon-champions/schemas";
import { calculateStats } from "./stats.js";
import { getEffectiveness, type TypeChart } from "./typeEffectiveness.js";

export interface TeamAnalysisContext {
  formsById: Record<string, PokemonForm>;
  movesById: Record<string, Move>;
  statAlignmentsById: Record<string, StatAlignment>;
  abilitiesById: Record<string, Ability>;
  typeChart: TypeChart;
  // Optional, and not yet supplied by most existing callers (this app's
  // damage-calculator-adjacent modules predate held-item modeling here) -
  // when present, rankTeamSpeed applies a held item's own real speed
  // stat-multiplier (Choice Scarf: 1.5x) on top of the base-stat speed
  // formula, instead of base-stat speed alone.
  itemsById?: Record<string, Item>;
}

export interface MemberDefensiveProfile {
  memberIndex: number;
  formId: string | null;
  /**
   * Type-chart multiplier per attacking type, with the member's chosen
   * ability's modeled effects applied if it has any (16 abilities so far -
   * see AbilityEffectSchema) - held-item modifiers are not applied.
   */
  effectivenessByAttackingType: Record<PokemonType, number>;
}

// Mostly the raw type chart (per the brief's own distinction between "raw
// type charts" and "actual ability-dependent matchups"), plus whatever
// defensive AbilityEffect mechanics are modeled for the member's chosen
// ability (full-type immunity, a flat resistance/weakness multiplier, or a
// Filter/Solid-Rock-style super-effective reduction - see
// AbilityEffectSchema). Held-item modifiers are still not applied - there
// is no item-effects model yet.
export function analyzeTeamDefense(team: Team, context: TeamAnalysisContext): MemberDefensiveProfile[] {
  const { formsById, abilitiesById, typeChart } = context;
  return team.members.map((member, memberIndex) => {
    const form = member.formId ? formsById[member.formId] : undefined;
    const ability = member.abilityId ? abilitiesById[member.abilityId] : undefined;
    const effectivenessByAttackingType = {} as Record<PokemonType, number>;
    for (const attackingType of ALL_POKEMON_TYPES) {
      effectivenessByAttackingType[attackingType] = form
        ? getEffectiveness(attackingType, form.types, typeChart, ability)
        : 1;
    }
    return { memberIndex, formId: member.formId, effectivenessByAttackingType };
  });
}

export interface CoverageSource {
  memberIndex: number;
  moveId: string;
}

export interface OffensiveCoverageEntry {
  defendingType: PokemonType;
  /** Best multiplier any current move on the team achieves against a Pokemon of this single type. */
  bestMultiplier: number;
  achievedBy: CoverageSource[];
}

// Evaluated against each of the 18 single types individually, not every
// dual-type combination - the standard simplification used by Smogon-style
// coverage tools, and the only way to keep this readable in a mobile UI.
// Each move's own user is passed as the attacker for getEffectiveness, so
// an attacker-side AbilityEffect (e.g. Scrappy) is reflected here too -
// the defending side is always a hypothetical pure single type, so there's
// no defender ability to apply.
export function analyzeTeamOffense(team: Team, context: TeamAnalysisContext): OffensiveCoverageEntry[] {
  const { movesById, abilitiesById, typeChart } = context;
  return ALL_POKEMON_TYPES.map((defendingType) => {
    let bestMultiplier = 0;
    let achievedBy: CoverageSource[] = [];

    team.members.forEach((member, memberIndex) => {
      const ability = member.abilityId ? abilitiesById[member.abilityId] : undefined;
      member.moveIds.forEach((moveId) => {
        const move = movesById[moveId];
        if (!move || move.power === null) return;

        const multiplier = getEffectiveness(move.type, [defendingType], typeChart, undefined, ability);
        if (multiplier > bestMultiplier) {
          bestMultiplier = multiplier;
          achievedBy = [{ memberIndex, moveId }];
        } else if (multiplier === bestMultiplier && multiplier > 0) {
          achievedBy.push({ memberIndex, moveId });
        }
      });
    });

    return { defendingType, bestMultiplier, achievedBy };
  });
}

export interface SpeedTierEntry {
  memberIndex: number;
  formId: string | null;
  speed: number;
}

export interface SpeedTierOptions {
  /** Reverses turn order, so slowest acts first - represented here as ascending sort. */
  trickRoom?: boolean;
  /** Doubles every member's speed, matching Tailwind's in-game effect. */
  tailwind?: boolean;
}

export function rankTeamSpeed(
  team: Team,
  context: TeamAnalysisContext,
  options: SpeedTierOptions = {},
): SpeedTierEntry[] {
  const { formsById, statAlignmentsById, itemsById } = context;

  const entries = team.members.map((member, memberIndex): SpeedTierEntry => {
    const form = member.formId ? formsById[member.formId] : undefined;
    const alignment = member.statAlignmentId ? statAlignmentsById[member.statAlignmentId] : undefined;
    let speed = form && alignment ? calculateStats(form.baseStats, member.statAllocation, alignment).speed : 0;

    const item = member.itemId ? itemsById?.[member.itemId] : undefined;
    const itemSpeedEffect = item?.effects.find((effect) => effect.kind === "stat-multiplier" && effect.stat === "speed");
    if (itemSpeedEffect?.kind === "stat-multiplier") speed = Math.floor(speed * itemSpeedEffect.multiplier);

    if (options.tailwind) speed *= 2;
    return { memberIndex, formId: member.formId, speed };
  });

  entries.sort((a, b) => (options.trickRoom ? a.speed - b.speed : b.speed - a.speed));
  return entries;
}
