import {
  ALL_POKEMON_TYPES,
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
  typeChart: TypeChart;
}

export interface MemberDefensiveProfile {
  memberIndex: number;
  formId: string;
  /** Raw type-chart multiplier per attacking type - no ability/item modifiers applied. */
  effectivenessByAttackingType: Record<PokemonType, number>;
}

// Raw type chart only (per the brief's own distinction between "raw type
// charts" and "actual ability-dependent matchups"). Ability/item modifiers
// like Levitate or Flash Fire are not applied - there is no ability-effect
// data model yet.
export function analyzeTeamDefense(team: Team, context: TeamAnalysisContext): MemberDefensiveProfile[] {
  const { formsById, typeChart } = context;
  return team.members.map((member, memberIndex) => {
    const form = formsById[member.formId];
    const effectivenessByAttackingType = {} as Record<PokemonType, number>;
    for (const attackingType of ALL_POKEMON_TYPES) {
      effectivenessByAttackingType[attackingType] = form
        ? getEffectiveness(attackingType, form.types, typeChart)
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
export function analyzeTeamOffense(team: Team, context: TeamAnalysisContext): OffensiveCoverageEntry[] {
  const { movesById, typeChart } = context;
  return ALL_POKEMON_TYPES.map((defendingType) => {
    let bestMultiplier = 0;
    let achievedBy: CoverageSource[] = [];

    team.members.forEach((member, memberIndex) => {
      member.moveIds.forEach((moveId) => {
        const move = movesById[moveId];
        if (!move || move.power === null) return;

        const multiplier = getEffectiveness(move.type, [defendingType], typeChart);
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
  formId: string;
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
  const { formsById, statAlignmentsById } = context;

  const entries = team.members.map((member, memberIndex): SpeedTierEntry => {
    const form = formsById[member.formId];
    const alignment = statAlignmentsById[member.statAlignmentId];
    let speed = form && alignment ? calculateStats(form.baseStats, member.statAllocation, alignment).speed : 0;
    if (options.tailwind) speed *= 2;
    return { memberIndex, formId: member.formId, speed };
  });

  entries.sort((a, b) => (options.trickRoom ? a.speed - b.speed : b.speed - a.speed));
  return entries;
}
