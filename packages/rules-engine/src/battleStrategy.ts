import {
  ALL_POKEMON_TYPES,
  type Ability,
  type ArchetypeDefinition,
  type Item,
  type PokemonType,
  type StatAllocation,
  type Team,
  type TeamMember,
} from "@pokemon-champions/schemas";
import { calculateDamage, getAutoWeather, type DamageCombatant, type Weather } from "./damageCalculator.js";
import { getMemberRoleTags, ROLE_TAG_LABELS, type RoleTag } from "./roleTags.js";
import { calculateStats } from "./stats.js";
import { rankTeamSpeed, type TeamAnalysisContext } from "./teamAnalysis.js";
import { getEffectiveness } from "./typeEffectiveness.js";

// ---------------------------------------------------------------------------
// Opponent context: the one thing every tab of the Battle Strategy screen
// varies. Best Leads uses "none", Matchups uses "archetype", Opponent Scout
// uses "type-core" or "specific" - every kind feeds the exact same scoring
// engine below (scoreLeadPair/rankAllLeadPairs), per the "reuse the same
// recommendation engine across all three tabs" requirement.
// ---------------------------------------------------------------------------

export type OpponentContext =
  | { kind: "none" }
  | { kind: "type-core"; types: PokemonType[] }
  | { kind: "archetype"; archetype: ArchetypeDefinition }
  | { kind: "specific"; members: TeamMember[] };

// Two deliberately separate axes - conflating them was a real bug: a
// recommendation can be built from a fully-known opponent (high
// opponentInfoCompleteness) while the RECOMMENDATION ITSELF is shaky
// because your own pair has no item/ability/moves chosen yet (low
// buildCompleteness), or vice versa. Neither is a win-probability - both
// are "how much real data backs this" completeness ratings.
export type DataCompleteness = "low" | "medium" | "high";

// "none" has no opponent-dependent claim to make at all - it's deliberately
// not part of this union's "how much do we know about the opponent" scale.
function deriveOpponentInfoCompleteness(opponent: OpponentContext): DataCompleteness | null {
  switch (opponent.kind) {
    case "none":
      return null;
    case "type-core":
      return "low";
    case "archetype":
      return "medium";
    case "specific": {
      const resolved = opponent.members.filter((m) => m.formId !== null);
      if (resolved.length === 0) return "low";
      const fullyBuilt = resolved.filter((m) => m.abilityId !== null && m.itemId !== null && m.moveIds.length > 0);
      const ratio = fullyBuilt.length / resolved.length;
      if (ratio >= 0.75) return "high";
      if (ratio > 0) return "medium";
      return "low";
    }
  }
}

// How much of OUR OWN lead pair's build is actually filled in - independent
// of how much is known about the opponent. A pair with no ability/item/
// moves chosen yet can't really be reasoned about regardless of opponent
// knowledge, and that should read as its own caveat, not get silently
// absorbed into (or confused with) the opponent-side number above.
function deriveBuildCompleteness(pair: ResolvedMemberInfo[]): DataCompleteness {
  const fullyBuilt = pair.filter((m) => m.member.abilityId !== null && m.member.itemId !== null && m.member.moveIds.length > 0);
  if (fullyBuilt.length === pair.length) return "high";
  if (fullyBuilt.length > 0) return "medium";
  return "low";
}

const NEUTRAL_ALLOCATION: StatAllocation = {
  hp: 0,
  attack: 0,
  defense: 0,
  specialAttack: 0,
  specialDefense: 0,
  speed: 0,
};

// Converts any opponent representation (a real/partial roster, or an
// archetype's curated representative builds) into the same TeamMember
// shape the rest of this module already knows how to score against. An
// archetype representative's statAlignmentId/statAllocation are never
// specified (that's not part of ArchetypeRepresentative - only form/
// ability/item/moves are), so a neutral Hardy/0-points baseline is used
// for its damage-calc stats rather than guessing a spread.
function archetypeAsOpponentMembers(archetype: ArchetypeDefinition): TeamMember[] {
  return archetype.representatives.map((rep) => ({
    formId: rep.formId,
    abilityId: rep.exampleAbilityId,
    itemId: rep.exampleItemId,
    statAlignmentId: "hardy",
    statAllocation: NEUTRAL_ALLOCATION,
    moveIds: rep.exampleMoveIds,
  }));
}

function resolveOpponentMembers(opponent: OpponentContext): TeamMember[] | null {
  if (opponent.kind === "specific") return opponent.members;
  if (opponent.kind === "archetype") return archetypeAsOpponentMembers(opponent.archetype);
  return null;
}

// "none"/"type-core" have no real opponent roster - type synergy falls back
// to the given type list (ALL_POKEMON_TYPES for "none", meaning "how
// versatile is this pair in the abstract", or the 1-2 named types for
// "type-core").
function resolveOpponentTypes(opponent: OpponentContext): PokemonType[] {
  if (opponent.kind === "type-core") return opponent.types;
  return [...ALL_POKEMON_TYPES];
}

// ---------------------------------------------------------------------------
// Resolved-member helpers
// ---------------------------------------------------------------------------

interface ResolvedMemberInfo {
  memberIndex: number;
  member: TeamMember;
  name: string;
  types: readonly PokemonType[];
  ability?: Ability;
  roleTags: RoleTag[];
}

function resolveMemberInfo(member: TeamMember, memberIndex: number, context: TeamAnalysisContext): ResolvedMemberInfo | null {
  const form = member.formId ? context.formsById[member.formId] : undefined;
  if (!form) return null;
  const ability = member.abilityId ? context.abilitiesById[member.abilityId] : undefined;
  return {
    memberIndex,
    member,
    name: form.name,
    types: form.types,
    ability,
    roleTags: getMemberRoleTags(member),
  };
}

function toDamageCombatant(member: TeamMember, context: TeamAnalysisContext): DamageCombatant | null {
  const form = member.formId ? context.formsById[member.formId] : undefined;
  if (!form) return null;
  const alignment = member.statAlignmentId ? context.statAlignmentsById[member.statAlignmentId] : context.statAlignmentsById["hardy"];
  if (!alignment) return null;
  const ability = member.abilityId ? context.abilitiesById[member.abilityId] : undefined;
  const item = member.itemId ? context.itemsById?.[member.itemId] : undefined;
  return {
    types: form.types,
    ability,
    item,
    pokemonId: form.pokemonId,
    stats: calculateStats(form.baseStats, member.statAllocation, alignment),
  };
}

// Every single-use consumable item in this project's fixture (Berries,
// Terrain Seeds, White Herb, Focus Sash - none of which set `isBerry` for
// the non-Berry ones) shares this exact real effectText phrase, so this is
// a live check against real data rather than a hand-maintained id list.
// Used to tell whether Unburden has a realistic near-term trigger (its
// holder's own item will actually get consumed) vs. being dead weight on a
// build holding a permanent item like Life Orb or Choice Scarf.
function isConsumableItem(item: Item | undefined): boolean {
  return item ? item.effectText.includes("after a single use") : false;
}

function bestRealMoveByPower(member: TeamMember, context: TeamAnalysisContext): { id: string; name: string } | null {
  let best: { id: string; name: string; power: number } | null = null;
  for (const moveId of member.moveIds) {
    const move = context.movesById[moveId];
    if (!move || move.power === null) continue;
    if (!best || move.power > best.power) best = { id: move.id, name: move.name, power: move.power };
  }
  return best ? { id: best.id, name: best.name } : null;
}

// ---------------------------------------------------------------------------
// Negative interactions: things that work against each other on the same
// side, not against the opponent.
// ---------------------------------------------------------------------------

export type NegativeInteractionKind =
  | "conflicting-weather"
  | "friendly-fire"
  | "competing-speed-control"
  | "redundant-setup-dependency";

export interface NegativeInteraction {
  kind: NegativeInteractionKind;
  description: string;
  memberIndexes: number[];
}

// Real spread moves that hit the user's OWN side too ("all adjacent
// Pokémon" in cartridge move-target terms) - NOT the larger set of moves
// that merely hit multiple opposing Pokémon ("all adjacent foes", e.g. Heat
// Wave/Blizzard/Rock Slide/Dazzling Gleam/Icy Wind/Electroweb/Snarl/
// Boomburst/Hyper Voice/Sludge Wave, which never hit an ally and so are
// deliberately excluded here). The Move schema has no `target` field at all
// (see DamageCalculatorOptions.isSpreadMove's own doc comment: "this
// calculator has no concept of how many targets a move actually has"), so
// this is a small, named, hand-curated list in the same spirit as
// roleTags.ts's PRIORITY_MOVE_IDS - real, named cartridge "all adjacent
// Pokémon" moves, not a guess, and specifically not the larger foe-only
// spread-move set.
const ALLY_HITTING_SPREAD_MOVE_IDS = new Set([
  "earthquake",
  "bulldoze",
  "surf",
  "muddy-water",
  "discharge",
  "eruption",
  "water-spout",
  "explosion",
  "self-destruct",
]);

function findNegativeInteractions(members: ResolvedMemberInfo[], context: TeamAnalysisContext): NegativeInteraction[] {
  const interactions: NegativeInteraction[] = [];

  // Conflicting weather: 2+ distinct auto-weather abilities in the group.
  const weatherSetters = members
    .map((m) => ({ memberIndex: m.memberIndex, name: m.name, weather: getAutoWeather(m.ability) }))
    .filter((entry): entry is { memberIndex: number; name: string; weather: Weather } => entry.weather !== null);
  const distinctWeathers = new Set(weatherSetters.map((w) => w.weather));
  if (distinctWeathers.size >= 2) {
    interactions.push({
      kind: "conflicting-weather",
      description: `${weatherSetters.map((w) => `${w.name} (${w.weather})`).join(" and ")} set different weather - only one can be active at a time.`,
      memberIndexes: weatherSetters.map((w) => w.memberIndex),
    });
  }

  // Friendly fire: a known ally-hitting spread move that isn't a
  // type-immune/0x hit on a teammate (getEffectiveness already applies the
  // teammate's real ability-granted immunities - Levitate/Water Absorb/
  // Volt Absorb/Lightning Rod/Motor Drive/Storm Drain/Flash Fire/Sap Sipper
  // are all modeled as real `type-immunity` AbilityEffects, not guessed).
  for (const attacker of members) {
    for (const moveId of attacker.member.moveIds) {
      if (!ALLY_HITTING_SPREAD_MOVE_IDS.has(moveId)) continue;
      const move = context.movesById[moveId];
      if (!move || move.power === null) continue;
      for (const ally of members) {
        if (ally.memberIndex === attacker.memberIndex) continue;
        const multiplier = getEffectiveness(move.type, ally.types, context.typeChart, ally.ability);
        if (multiplier > 0) {
          interactions.push({
            kind: "friendly-fire",
            description: `${attacker.name}'s ${move.name} also hits ${ally.name} (${multiplier}x) as a spread move.`,
            memberIndexes: [attacker.memberIndex, ally.memberIndex],
          });
        }
      }
    }
  }

  // Competing speed control: one member wants Trick Room, another wants Tailwind.
  const trickRoomSetters = members.filter((m) => m.member.moveIds.includes("trick-room"));
  const tailwindSetters = members.filter((m) => m.member.moveIds.includes("tailwind"));
  if (trickRoomSetters.length > 0 && tailwindSetters.length > 0) {
    interactions.push({
      kind: "competing-speed-control",
      description: `${trickRoomSetters.map((m) => m.name).join("/")} wants Trick Room while ${tailwindSetters.map((m) => m.name).join("/")} wants Tailwind - these cancel each other out.`,
      memberIndexes: [...new Set([...trickRoomSetters, ...tailwindSetters].map((m) => m.memberIndex))],
    });
  }

  // Redundant setup dependency: 2+ members each need their own free setup turn.
  const setters = members.filter((m) => m.roleTags.includes("setup"));
  if (setters.length >= 2) {
    interactions.push({
      kind: "redundant-setup-dependency",
      description: `${setters.map((m) => m.name).join(" and ")} both depend on a free turn to set up - the team can only protect one at a time.`,
      memberIndexes: setters.map((m) => m.memberIndex),
    });
  }

  return interactions;
}

// ---------------------------------------------------------------------------
// Strategy categories
// ---------------------------------------------------------------------------

export type StrategyCategory =
  | "balanced-default"
  | "offensive-pressure"
  | "speed-control"
  | "disruption"
  | "setup-support"
  | "weather-control"
  | "trick-room"
  | "defensive-positioning";

export const STRATEGY_CATEGORY_LABELS: Record<StrategyCategory, string> = {
  "balanced-default": "Balanced",
  "offensive-pressure": "Offensive pressure",
  "speed-control": "Speed control",
  disruption: "Disruption",
  "setup-support": "Setup support",
  "weather-control": "Weather control",
  "trick-room": "Trick Room",
  "defensive-positioning": "Defensive positioning",
};

function categorizePair(
  pair: ResolvedMemberInfo[],
  offensivePressure: number,
  bulkScore: number,
  weights: BattleStrategyScoringWeights,
): StrategyCategory {
  if (pair.some((m) => getAutoWeather(m.ability) !== null)) return "weather-control";
  if (pair.some((m) => m.member.moveIds.includes("trick-room"))) return "trick-room";
  if (pair.some((m) => m.member.moveIds.includes("tailwind"))) return "speed-control";
  if (pair.some((m) => m.roleTags.includes("setup"))) return "setup-support";
  if (pair.some((m) => m.roleTags.includes("redirection") || m.roleTags.includes("priority-pressure"))) return "disruption";
  if (offensivePressure >= weights.offensivePressureCategoryThreshold) return "offensive-pressure";
  if (bulkScore >= weights.bulkCategoryThreshold) return "defensive-positioning";
  return "balanced-default";
}

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------

// Every number below is a first-pass heuristic weight, not a tuned or
// validated constant - exposed as an overridable parameter (rather than
// inlined into the scoring math) specifically so it can be re-tuned later
// against real teams without touching the scoring logic itself. totalScore
// is a relative compatibility rating for ranking pairs against each other,
// never a win probability or percentage - nothing in this module should
// ever render it as one.
export interface BattleStrategyScoringWeights {
  typeSynergyWeight: number;
  speedControlFitWeight: number;
  offensivePressureWeight: number;
  negativeInteractionPenalty: number;
  /** Scales the no-opponent "average real move power" fallback onto roughly the same numeric range as the damage-calc branch. */
  offensivePressureFallbackScale: number;
  /** offensivePressure (0-100ish, a %HP-rooted number) at/above which a pair is categorized "offensive-pressure" absent a stronger signal. */
  offensivePressureCategoryThreshold: number;
  /** Average of both base Defense/Sp. Def at/above which a pair is categorized "defensive-positioning" absent a stronger signal. */
  bulkCategoryThreshold: number;
}

export const DEFAULT_SCORING_WEIGHTS: BattleStrategyScoringWeights = {
  typeSynergyWeight: 10,
  speedControlFitWeight: 3,
  offensivePressureWeight: 0.3,
  negativeInteractionPenalty: -3,
  offensivePressureFallbackScale: 1.5,
  offensivePressureCategoryThreshold: 60,
  bulkCategoryThreshold: 110,
};

export interface LeadPairScoreComponents {
  typeSynergy: number;
  speedControlFit: number;
  offensivePressure: number;
  negativeInteractionPenalty: number;
}

export interface LeadPairScore {
  memberIndexes: [number, number];
  totalScore: number;
  components: LeadPairScoreComponents;
  strategyCategory: StrategyCategory;
  roleTags: RoleTag[];
  negativeInteractions: NegativeInteraction[];
}

function average(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((sum, v) => sum + v, 0) / values.length;
}

// Average best-multiplier a set of attackers achieves against a set of
// defending types, and vice versa - the same shape leadSuggestions.ts's
// scoreAgainstTypeCore/scoreAgainstTeam already use, generalized to any
// opponent representation this module resolves to (a real roster, an
// archetype's representatives, or an abstract type list / "all 18 types"
// for "no opponent known").
function typeSynergyScore(
  pair: ResolvedMemberInfo[],
  opponentMembers: TeamMember[] | null,
  opponentTypes: PokemonType[],
  context: TeamAnalysisContext,
): number {
  if (opponentMembers) {
    let outgoing: number[] = [];
    let incoming: number[] = [];
    for (const defender of opponentMembers) {
      const defenderForm = defender.formId ? context.formsById[defender.formId] : undefined;
      if (!defenderForm) continue;
      const defenderAbility = defender.abilityId ? context.abilitiesById[defender.abilityId] : undefined;
      let best = 0;
      for (const attacker of pair) {
        for (const moveId of attacker.member.moveIds) {
          const move = context.movesById[moveId];
          if (!move || move.power === null) continue;
          const multiplier = getEffectiveness(move.type, defenderForm.types, context.typeChart, defenderAbility, attacker.ability);
          if (multiplier > best) best = multiplier;
        }
      }
      outgoing.push(best);

      for (const moveId of defender.moveIds) {
        const move = context.movesById[moveId];
        if (!move || move.power === null) continue;
        for (const target of pair) {
          const multiplier = getEffectiveness(move.type, target.types, context.typeChart, target.ability, defenderAbility);
          incoming.push(multiplier);
        }
      }
    }
    return average(outgoing) - average(incoming);
  }

  const outgoing = opponentTypes.map((type) => {
    let best = 0;
    for (const attacker of pair) {
      for (const moveId of attacker.member.moveIds) {
        const move = context.movesById[moveId];
        if (!move || move.power === null) continue;
        const multiplier = getEffectiveness(move.type, [type], context.typeChart, undefined, attacker.ability);
        if (multiplier > best) best = multiplier;
      }
    }
    return best;
  });
  const incoming = pair.flatMap((defender) =>
    opponentTypes.map((type) => getEffectiveness(type, defender.types, context.typeChart, defender.ability)),
  );
  return average(outgoing) - average(incoming);
}

// Unburden only actually ramps Speed once its holder's OWN item is
// consumed - a build holding a permanent item (Life Orb, Choice Scarf, a
// Mega Stone, ...) hasn't satisfied that activation requirement and
// shouldn't score as if it had (it could still happen via Knock Off/Fling,
// but that's the opponent's choice, not this build's own plan - a real
// "potential opportunity" rather than an onging thing, left out of the
// score and only mentioned as a caveat in reasoning text). Speed Boost has
// no activation requirement at all (it ramps every turn survived,
// unconditionally), so it's never gated this way.
function hasRealizedSpeedRamp(member: ResolvedMemberInfo, context: TeamAnalysisContext): boolean {
  if (member.ability?.id !== "unburden") return true;
  const item = member.member.itemId ? context.itemsById?.[member.member.itemId] : undefined;
  return isConsumableItem(item);
}

function speedControlFitScore(pair: ResolvedMemberInfo[], context: TeamAnalysisContext): number {
  let score = 0;
  if (pair.some((m) => m.roleTags.includes("speed-control"))) score += 2;
  if (pair.some((m) => m.roleTags.includes("speed-ramp") && hasRealizedSpeedRamp(m, context))) score += 1;
  if (pair.some((m) => m.roleTags.includes("priority-pressure"))) score += 1;
  if (pair.some((m) => m.roleTags.includes("priority-support"))) score += 1;
  return score;
}

// Real mechanically-grounded number when a statted opponent exists (average
// best real-damage % this pair's real moves achieve against the opponent's
// real/representative roster); falls back to a real-but-weaker signal
// (average real move power) when there's no opponent to calculate against
// at all - never a fabricated number either way.
function offensivePressureScore(
  pair: ResolvedMemberInfo[],
  opponentMembers: TeamMember[] | null,
  context: TeamAnalysisContext,
  weights: BattleStrategyScoringWeights,
): number {
  if (opponentMembers && opponentMembers.length > 0) {
    const perOpponent: number[] = [];
    for (const defender of opponentMembers) {
      const defenderCombatant = toDamageCombatant(defender, context);
      if (!defenderCombatant) continue;
      let best = 0;
      for (const attacker of pair) {
        const attackerCombatant = toDamageCombatant(attacker.member, context);
        if (!attackerCombatant) continue;
        for (const moveId of attacker.member.moveIds) {
          const move = context.movesById[moveId];
          if (!move) continue;
          const result = calculateDamage(move, attackerCombatant, defenderCombatant, context.typeChart);
          if (result && result.maxPercent > best) best = result.maxPercent;
        }
      }
      perOpponent.push(best);
    }
    return average(perOpponent);
  }

  const powers = pair.flatMap((m) =>
    m.member.moveIds.map((id) => context.movesById[id]?.power).filter((p): p is number => typeof p === "number"),
  );
  return average(powers) * weights.offensivePressureFallbackScale;
}

export function scoreLeadPair(
  team: Team,
  pairIndexes: [number, number],
  opponent: OpponentContext,
  context: TeamAnalysisContext,
  weights: BattleStrategyScoringWeights = DEFAULT_SCORING_WEIGHTS,
): LeadPairScore | null {
  const pair = pairIndexes
    .map((index) => resolveMemberInfo(team.members[index]!, index, context))
    .filter((m): m is ResolvedMemberInfo => m !== null);
  if (pair.length !== 2) return null;

  const opponentMembers = resolveOpponentMembers(opponent);
  const opponentTypes = resolveOpponentTypes(opponent);

  const typeSynergy = typeSynergyScore(pair, opponentMembers, opponentTypes, context);
  const speedControlFit = speedControlFitScore(pair, context);
  const offensivePressure = offensivePressureScore(pair, opponentMembers, context, weights);
  const negativeInteractions = findNegativeInteractions(pair, context);
  const negativeInteractionPenalty = negativeInteractions.length * weights.negativeInteractionPenalty;

  const totalScore =
    typeSynergy * weights.typeSynergyWeight +
    speedControlFit * weights.speedControlFitWeight +
    offensivePressure * weights.offensivePressureWeight +
    negativeInteractionPenalty;

  const bulkScore = average(
    pair.flatMap((m) => {
      const form = m.member.formId ? context.formsById[m.member.formId] : undefined;
      return form ? [form.baseStats.defense, form.baseStats.specialDefense] : [];
    }),
  );

  return {
    memberIndexes: pairIndexes,
    totalScore,
    components: { typeSynergy, speedControlFit, offensivePressure, negativeInteractionPenalty },
    strategyCategory: categorizePair(pair, offensivePressure, bulkScore, weights),
    roleTags: [...new Set(pair.flatMap((m) => m.roleTags))],
    negativeInteractions,
  };
}

// ---------------------------------------------------------------------------
// Backline suggestion
// ---------------------------------------------------------------------------

export interface BacklineSuggestion {
  memberIndexes: number[];
  reasoning: string[];
}

function scoreBacklineCandidate(
  pair: ResolvedMemberInfo[],
  candidate: ResolvedMemberInfo,
  context: TeamAnalysisContext,
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  for (const type of ALL_POKEMON_TYPES) {
    const pairIsWeak = pair.every((m) => getEffectiveness(type, m.types, context.typeChart, m.ability) >= 2);
    if (!pairIsWeak) continue;
    const candidateEff = getEffectiveness(type, candidate.types, context.typeChart, candidate.ability);
    if (candidateEff === 0) {
      score += 3;
      reasons.push(`${candidate.name} is immune to ${type}, a shared weakness of the lead pair.`);
    } else if (candidateEff <= 0.5) {
      score += 2;
      reasons.push(`${candidate.name} resists ${type}, a shared weakness of the lead pair.`);
    }
  }

  const pairTags = new Set(pair.flatMap((m) => m.roleTags));
  for (const tag of candidate.roleTags) {
    if (!pairTags.has(tag)) {
      score += 1;
      reasons.push(`${candidate.name} brings something this pair lacks: ${ROLE_TAG_LABELS[tag]}`);
    }
  }

  return { score, reasons };
}

function suggestBackline(
  team: Team,
  pairIndexes: [number, number],
  context: TeamAnalysisContext,
): BacklineSuggestion {
  const pair = pairIndexes
    .map((index) => resolveMemberInfo(team.members[index]!, index, context))
    .filter((m): m is ResolvedMemberInfo => m !== null);

  const candidates = team.members
    .map((member, index) => resolveMemberInfo(member, index, context))
    .filter((m): m is ResolvedMemberInfo => m !== null && !pairIndexes.includes(m.memberIndex));

  const scored = candidates
    .map((candidate) => ({ candidate, ...scoreBacklineCandidate(pair, candidate, context) }))
    .sort((a, b) => b.score - a.score || a.candidate.memberIndex - b.candidate.memberIndex);

  const top = scored.slice(0, 2);
  return {
    memberIndexes: top.map((t) => t.candidate.memberIndex),
    reasoning: top.flatMap((t) => t.reasons).slice(0, 4),
  };
}

// ---------------------------------------------------------------------------
// Reasoning text
// ---------------------------------------------------------------------------

const WEATHER_LABELS: Record<Weather, string> = {
  none: "no weather",
  sun: "harsh sunlight",
  rain: "rain",
  sand: "a sandstorm",
  snow: "snow",
};

// A single short per-member role label (e.g. for a sprite card's caption),
// distinct from the pair's overall strategyCategory - two members of the
// same "speed-control" pair can have different individual jobs (one sets
// Tailwind, the other attacks). Priority order picks the single most
// notable real signal on that member specifically, falling back to
// "Offensive pressure" rather than leaving it blank.
function deriveMemberRole(info: ResolvedMemberInfo): string {
  if (getAutoWeather(info.ability) !== null) return "Weather setter";
  if (info.member.moveIds.includes("trick-room")) return "Trick Room setter";
  if (info.member.moveIds.includes("tailwind")) return "Speed control";
  if (info.roleTags.includes("setup")) return "Setup sweeper";
  if (info.roleTags.includes("redirection")) return "Redirection";
  if (info.roleTags.includes("priority-pressure")) return "Priority pressure";
  if (info.roleTags.includes("intimidate-pressure")) return "Intimidate support";
  if (info.roleTags.includes("support")) return "Support";
  return "Offensive pressure";
}

function openingActionFor(info: ResolvedMemberInfo, context: TeamAnalysisContext): string {
  if (info.member.moveIds.includes("trick-room")) return "Trick Room, if the opponent would otherwise outspeed you";
  if (info.member.moveIds.includes("tailwind")) return "Tailwind, if equipped and safe";
  if (info.member.moveIds.includes("fake-out")) return "Fake Out to disrupt the opponent's first move";
  if (info.member.moveIds.includes("follow-me")) return "Follow Me to redirect incoming attacks";
  if (info.member.moveIds.includes("rage-powder")) return "Rage Powder to redirect incoming attacks";
  const setupMove = info.member.moveIds.find((id) => ["calm-mind", "swords-dance", "dragon-dance"].includes(id));
  if (setupMove) return `${context.movesById[setupMove]?.name ?? setupMove}, if a free turn is available`;
  if (info.member.moveIds.includes("protect")) {
    const best = bestRealMoveByPower(info.member, context);
    return best ? `${best.name}, or Protect if the matchup looks unsafe` : "Protect and assess the opponent's lead";
  }
  const best = bestRealMoveByPower(info.member, context);
  return best ? `Apply pressure with ${best.name}` : "No damaging move on this build yet - add one to get a real opening plan";
}

function buildWhyThisWorks(
  pair: ResolvedMemberInfo[],
  score: LeadPairScore,
  context: TeamAnalysisContext,
): string[] {
  const lines: string[] = [];
  for (const tag of score.roleTags) {
    if (tag === "speed-ramp") {
      // Special-cased instead of the generic label: Unburden's bonus is
      // conditional on its own item actually getting consumed (see
      // hasRealizedSpeedRamp) and the reasoning text should say so rather
      // than claim it unconditionally.
      for (const info of pair) {
        if (!info.roleTags.includes("speed-ramp")) continue;
        if (info.ability?.id === "unburden") {
          const item = info.member.itemId ? context.itemsById?.[info.member.itemId] : undefined;
          lines.push(
            isConsumableItem(item)
              ? `${info.name}'s Unburden doubles its Speed once ${item!.name} is consumed.`
              : `${info.name}'s Unburden could double its Speed if its held item is ever consumed (e.g. Knock Off) - not guaranteed on this build.`,
          );
        } else {
          lines.push(`${info.name}'s ${info.ability?.name ?? "ability"} ramps its Speed every turn it survives.`);
        }
      }
      continue;
    }
    lines.push(ROLE_TAG_LABELS[tag]);
  }
  for (const info of pair) {
    const weather = getAutoWeather(info.ability);
    if (weather) lines.push(`${info.name}'s ${info.ability!.name} sets ${WEATHER_LABELS[weather]} on switch-in.`);
  }
  if (score.components.typeSynergy > 0.3) {
    lines.push("This pair's real moves threaten more than they're threatened by, based on type matchups.");
  } else if (score.components.typeSynergy < -0.3) {
    lines.push("This pair is more exposed than it threatens on paper - lead with care and consider Protect.");
  }
  if (lines.length === 0) {
    lines.push("No standout synergy signal yet - this pairing is a type-neutral, role-neutral default.");
  }
  return lines;
}

function buildThreatsAndWeaknesses(pair: ResolvedMemberInfo[], context: TeamAnalysisContext): string[] {
  const lines: string[] = [];
  for (const info of pair) {
    for (const type of ALL_POKEMON_TYPES) {
      const multiplier = getEffectiveness(type, info.types, context.typeChart, info.ability);
      if (multiplier >= 2) lines.push(`${info.name} is weak to ${type}-type attacks (${multiplier}x).`);
    }
  }
  return lines.slice(0, 4);
}

function buildWinCondition(category: StrategyCategory, pair: ResolvedMemberInfo[], context: TeamAnalysisContext): string {
  const names = pair.map((m) => m.name).join(" and ");
  switch (category) {
    case "weather-control":
      return `Keep the weather-setter alive and let ${names} convert the boosted conditions into damage.`;
    case "trick-room":
      return `Land Trick Room, then clean up with ${names} while turn order is reversed.`;
    case "speed-control":
      return `Use the speed-control turn to outpace the opposing team and pick off key threats with ${names}.`;
    case "setup-support":
      return `Protect the setup sweeper on a safe turn, then sweep with its boosted stats.`;
    case "disruption":
      return `Disrupt the opponent's plan with priority or redirection, then clean up with ${names}'s real attacks.`;
    case "offensive-pressure":
      return `Overwhelm the opponent before their own plan comes online using ${names}'s raw power.`;
    case "defensive-positioning":
      return `Out-attrition the opponent through superior bulk and real type coverage.`;
    default:
      return `Adapt turn-by-turn using ${names}'s broad, real type coverage rather than one single gimmick.`;
  }
}

// ---------------------------------------------------------------------------
// Public: full recommendation (score + backline + reasoning) and ranking
// ---------------------------------------------------------------------------

export interface LeadRecommendation {
  memberIndexes: [number, number];
  strategyCategory: StrategyCategory;
  /** How much is actually known about the opponent (null when there is no opponent claim at all, e.g. Best Leads). */
  opponentInfoCompleteness: DataCompleteness | null;
  /** How much of THIS pair's own build (ability/item/moves) is actually filled in - independent of opponentInfoCompleteness. */
  buildCompleteness: DataCompleteness;
  /** A relative heuristic compatibility rating for ranking pairs against each other - never a win probability or percentage. */
  score: number;
  components: LeadPairScoreComponents;
  roleTags: RoleTag[];
  whyThisWorks: string[];
  openingPlan: Array<{ memberIndex: number; role: string; action: string }>;
  threatsAndWeaknesses: string[];
  winCondition: string;
  negativeInteractions: NegativeInteraction[];
  backline: BacklineSuggestion;
}

function toRecommendation(team: Team, score: LeadPairScore, opponent: OpponentContext, context: TeamAnalysisContext): LeadRecommendation {
  const pair = score.memberIndexes
    .map((index) => resolveMemberInfo(team.members[index]!, index, context))
    .filter((m): m is ResolvedMemberInfo => m !== null);

  return {
    memberIndexes: score.memberIndexes,
    strategyCategory: score.strategyCategory,
    opponentInfoCompleteness: deriveOpponentInfoCompleteness(opponent),
    buildCompleteness: deriveBuildCompleteness(pair),
    score: score.totalScore,
    components: score.components,
    roleTags: score.roleTags,
    whyThisWorks: buildWhyThisWorks(pair, score, context),
    openingPlan: pair.map((info) => ({
      memberIndex: info.memberIndex,
      role: deriveMemberRole(info),
      action: openingActionFor(info, context),
    })),
    threatsAndWeaknesses: buildThreatsAndWeaknesses(pair, context),
    winCondition: buildWinCondition(score.strategyCategory, pair, context),
    negativeInteractions: score.negativeInteractions,
    backline: suggestBackline(team, score.memberIndexes, context),
  };
}

// Evaluates every 2-of-N resolved-member pairing (all 15 for a full 6-roster
// team), scores each with scoreLeadPair, and returns the single best pair
// per strategy category that actually earns one - never padding out every
// category just to fill a slot (brief: "do not force a recommendation into
// every category if the team does not support it"). Index 0 is always the
// single highest-scoring pair overall, labeled with whichever category it
// actually earned (not forced to "Balanced").
export function rankAllLeadPairs(
  team: Team,
  opponent: OpponentContext,
  context: TeamAnalysisContext,
  weights: BattleStrategyScoringWeights = DEFAULT_SCORING_WEIGHTS,
): LeadRecommendation[] {
  const resolvedIndexes = team.members
    .map((member, index) => (member.formId !== null ? index : null))
    .filter((index): index is number => index !== null);

  const allScores: LeadPairScore[] = [];
  for (let a = 0; a < resolvedIndexes.length; a++) {
    for (let b = a + 1; b < resolvedIndexes.length; b++) {
      const score = scoreLeadPair(team, [resolvedIndexes[a]!, resolvedIndexes[b]!], opponent, context, weights);
      if (score) allScores.push(score);
    }
  }
  allScores.sort((a, b) => b.totalScore - a.totalScore);
  if (allScores.length === 0) return [];

  const best = allScores[0]!;
  const seenCategories = new Set<StrategyCategory>([best.strategyCategory]);
  const picked: LeadPairScore[] = [best];

  for (const score of allScores.slice(1)) {
    if (seenCategories.has(score.strategyCategory)) continue;
    seenCategories.add(score.strategyCategory);
    picked.push(score);
  }

  return picked.map((score) => toRecommendation(team, score, opponent, context));
}
