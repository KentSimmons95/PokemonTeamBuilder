import {
  ABILITY_FIXTURE,
  ARCHETYPE_FIXTURE,
  ITEM_FIXTURE,
  MOVE_FIXTURE,
  POKEMON_FORM_FIXTURE,
  STAT_ALIGNMENT_FIXTURE,
  TYPE_CHART,
} from "@pokemon-champions/data";
import type { Ability, Item, Move, PokemonForm, StatAlignment, Team, TeamMember } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { DEFAULT_SCORING_WEIGHTS, rankAllLeadPairs, scoreLeadPair, type OpponentContext } from "../battleStrategy.js";
import type { TeamAnalysisContext } from "../teamAnalysis.js";

const formsById: Record<string, PokemonForm> = Object.fromEntries(POKEMON_FORM_FIXTURE.map((f) => [f.id, f]));
const movesById: Record<string, Move> = Object.fromEntries(MOVE_FIXTURE.map((m) => [m.id, m]));
const statAlignmentsById: Record<string, StatAlignment> = Object.fromEntries(
  STAT_ALIGNMENT_FIXTURE.map((a) => [a.id, a]),
);
const abilitiesById: Record<string, Ability> = Object.fromEntries(ABILITY_FIXTURE.map((a) => [a.id, a]));
const itemsById: Record<string, Item> = Object.fromEntries(ITEM_FIXTURE.map((i) => [i.id, i]));

const context: TeamAnalysisContext = { formsById, movesById, statAlignmentsById, abilitiesById, itemsById, typeChart: TYPE_CHART };

const ZERO_ALLOCATION = { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 };

function member(overrides: Partial<TeamMember>): TeamMember {
  return {
    formId: "heatran-base",
    itemId: null,
    abilityId: "flash-fire",
    statAlignmentId: "hardy",
    statAllocation: ZERO_ALLOCATION,
    moveIds: ["protect"],
    ...overrides,
  };
}

// Same real seeded roster as leadSuggestions.test.ts/teamAnalysis.test.ts,
// with a Torkoal (Drought) and a dedicated Trick Room setter swapped in so
// weather-control/trick-room categories have something real to find.
function buildTeam(): Team {
  return {
    id: "team-1",
    name: "Battle strategy fixture team",
    regulationId: "regulation-m-d",
    members: [
      member({ formId: "heatran-base", moveIds: ["earth-power", "flash-cannon", "earthquake", "protect"] }),
      member({ formId: "garchomp-base", abilityId: "rough-skin", moveIds: ["earthquake", "dragon-pulse"] }),
      member({ formId: "latias-base", abilityId: "levitate", moveIds: ["dragon-pulse", "icy-wind"] }),
      member({ formId: "latios-base", abilityId: "levitate", moveIds: ["draco-meteor", "tailwind"] }),
      member({ formId: "dondozo-base", abilityId: "unaware", moveIds: ["liquidation", "heavy-slam"] }),
      member({ formId: "tatsugiri-base", abilityId: "commander", moveIds: ["helping-hand", "taunt"] }),
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

const NONE: OpponentContext = { kind: "none" };

describe("rankAllLeadPairs", () => {
  it("returns an empty array when fewer than 2 roster slots are resolved", () => {
    const team = buildTeam();
    team.members = [team.members[0]!, { ...team.members[1]!, formId: null }];
    expect(rankAllLeadPairs(team, NONE, context)).toEqual([]);
  });

  it("ranks all resolved pairs and puts the single highest score first", () => {
    const team = buildTeam();
    const recs = rankAllLeadPairs(team, NONE, context);
    expect(recs.length).toBeGreaterThan(0);
    for (let i = 1; i < recs.length; i++) {
      expect(recs[0]!.score).toBeGreaterThanOrEqual(recs[i]!.score);
    }
  });

  it("never returns two recommendations with the same strategy category", () => {
    const team = buildTeam();
    const recs = rankAllLeadPairs(team, NONE, context);
    const categories = recs.map((r) => r.strategyCategory);
    expect(new Set(categories).size).toBe(categories.length);
  });

  it("does not invent a weather-control recommendation when no member has an auto-weather ability", () => {
    const team = buildTeam(); // no Drought/Drizzle/Sand Stream/Snow Warning anywhere in this roster
    const recs = rankAllLeadPairs(team, NONE, context);
    expect(recs.some((r) => r.strategyCategory === "weather-control")).toBe(false);
  });

  it("surfaces a real speed-control recommendation for the Tailwind-carrying pair", () => {
    const team = buildTeam();
    const recs = rankAllLeadPairs(team, NONE, context);
    const speedControl = recs.find((r) => r.strategyCategory === "speed-control");
    expect(speedControl).toBeDefined();
    expect(speedControl!.memberIndexes).toContain(3); // latios-base, the Tailwind carrier
  });

  it("opening-plan actions only ever cite moves actually on that member's build", () => {
    const team = buildTeam();
    const recs = rankAllLeadPairs(team, NONE, context);
    for (const rec of recs) {
      for (const step of rec.openingPlan) {
        const member2 = team.members[step.memberIndex]!;
        const moveNamesOnBuild = member2.moveIds.map((id) => context.movesById[id]?.name).filter(Boolean);
        // Every named move mentioned in the action text must be one this build actually has.
        const mentionsAMove = moveNamesOnBuild.some((name) => step.action.includes(name!));
        const isGenericFallback =
          step.action.startsWith("No damaging move") || step.action === "Protect and assess the opponent's lead";
        expect(mentionsAMove || isGenericFallback).toBe(true);
      }
    }
  });

  it("opponentInfoCompleteness is null with no opponent, low for a type-core, medium for an archetype, high for a fully-built specific opponent", () => {
    const team = buildTeam();
    expect(rankAllLeadPairs(team, { kind: "none" }, context)[0]!.opponentInfoCompleteness).toBeNull();
    expect(rankAllLeadPairs(team, { kind: "type-core", types: ["water"] }, context)[0]!.opponentInfoCompleteness).toBe("low");

    const rainArchetype = ARCHETYPE_FIXTURE.find((a) => a.id === "rain")!;
    expect(rankAllLeadPairs(team, { kind: "archetype", archetype: rainArchetype }, context)[0]!.opponentInfoCompleteness).toBe(
      "medium",
    );

    const fullyBuiltOpponent: TeamMember[] = [
      member({ formId: "garchomp-base", abilityId: "rough-skin", itemId: "choice-band", moveIds: ["earthquake", "outrage"] }),
    ];
    expect(rankAllLeadPairs(team, { kind: "specific", members: fullyBuiltOpponent }, context)[0]!.opponentInfoCompleteness).toBe(
      "high",
    );

    const speciesOnlyOpponent: TeamMember[] = [
      { formId: "garchomp-base", abilityId: null, itemId: null, statAlignmentId: null, statAllocation: ZERO_ALLOCATION, moveIds: [] },
    ];
    expect(rankAllLeadPairs(team, { kind: "specific", members: speciesOnlyOpponent }, context)[0]!.opponentInfoCompleteness).toBe(
      "low",
    );
  });

  it("buildCompleteness reflects the lead pair's own data, independent of opponentInfoCompleteness", () => {
    // A minimal 2-member team so there's exactly one possible pair -
    // rankAllLeadPairs's per-category dedup can't exclude it, unlike the
    // full 6-member fixture team where only the best pair per category
    // survives.
    const team: Team = {
      id: "team-2",
      name: "Minimal pair",
      regulationId: "regulation-m-d",
      // heatran-base has ability+moves but no item -> not "fully built".
      members: [
        member({ formId: "heatran-base", abilityId: "flash-fire", itemId: null, moveIds: ["earth-power", "protect"] }),
        member({ formId: "garchomp-base", abilityId: "rough-skin", itemId: "choice-band", moveIds: ["earthquake"] }),
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const fullyBuiltOpponent: TeamMember[] = [
      member({ formId: "incineroar-base", abilityId: "intimidate", itemId: "sitrus-berry", moveIds: ["fake-out"] }),
    ];
    const recs = rankAllLeadPairs(team, { kind: "specific", members: fullyBuiltOpponent }, context);
    expect(recs).toHaveLength(1);
    // Opponent is fully known (high) even though OUR pair is missing an item (medium) - the two must differ, not collapse into one value.
    expect(recs[0]!.opponentInfoCompleteness).toBe("high");
    expect(recs[0]!.buildCompleteness).toBe("medium");
  });

  it("does not flag friendly fire for foe-only spread moves (Heat Wave, Rock Slide, Dazzling Gleam)", () => {
    const team = buildTeam();
    team.members[0] = member({ formId: "heatran-base", abilityId: "flash-fire", moveIds: ["heat-wave"] });
    team.members[1] = member({ formId: "garchomp-base", abilityId: "rough-skin", moveIds: ["rock-slide"] });
    team.members[2] = member({ formId: "latias-base", abilityId: "levitate", moveIds: ["dazzling-gleam"] });

    for (const pairIndexes of [[0, 1], [0, 2], [1, 2]] as const) {
      const score = scoreLeadPair(team, pairIndexes, NONE, context);
      expect(score!.negativeInteractions.filter((n) => n.kind === "friendly-fire")).toEqual([]);
    }
  });

  it("flags friendly fire for real ally-hitting spread moves (Earthquake, Surf) when the ally isn't immune", () => {
    const team = buildTeam();
    team.members[0] = member({ formId: "heatran-base", abilityId: "flash-fire", moveIds: ["earthquake"] });
    team.members[1] = member({ formId: "incineroar-base", abilityId: "intimidate", moveIds: ["protect"] }); // grounded, no immunity
    const score = scoreLeadPair(team, [0, 1], NONE, context);
    expect(score!.negativeInteractions.some((n) => n.kind === "friendly-fire" && n.description.includes("Earthquake"))).toBe(true);
  });

  it("does not flag friendly fire for Earthquake/Surf against an ally with a real immunity", () => {
    const team = buildTeam();
    team.members[0] = member({ formId: "heatran-base", abilityId: "flash-fire", moveIds: ["earthquake"] });
    team.members[1] = member({ formId: "latias-base", abilityId: "levitate", moveIds: ["protect"] }); // Levitate: immune to Ground
    const earthquakeScore = scoreLeadPair(team, [0, 1], NONE, context);
    expect(earthquakeScore!.negativeInteractions.filter((n) => n.kind === "friendly-fire")).toEqual([]);

    team.members[0] = member({ formId: "pelipper-base", abilityId: "drizzle", moveIds: ["surf"] });
    team.members[1] = member({ formId: "incineroar-base", abilityId: "water-absorb", moveIds: ["protect"] }); // hypothetical immunity for this check
    const surfScore = scoreLeadPair(team, [0, 1], NONE, context);
    expect(surfScore!.negativeInteractions.filter((n) => n.kind === "friendly-fire")).toEqual([]);
  });

  it("only credits Unburden's speed-ramp when the holder's item is a real single-use consumable", () => {
    const team = buildTeam();
    team.members[0] = member({ formId: "sneasler-base", abilityId: "unburden", itemId: "white-herb", moveIds: ["close-combat"] });
    team.members[1] = member({ formId: "latias-base", abilityId: "levitate", moveIds: ["protect"] });
    const withConsumable = scoreLeadPair(team, [0, 1], NONE, context);

    team.members[0] = member({ formId: "sneasler-base", abilityId: "unburden", itemId: "life-orb", moveIds: ["close-combat"] });
    const withoutConsumable = scoreLeadPair(team, [0, 1], NONE, context);

    expect(withConsumable!.components.speedControlFit).toBeGreaterThan(withoutConsumable!.components.speedControlFit);
  });

  it("accepts configurable scoring weights without changing the default export's behavior", () => {
    const team = buildTeam();
    const customWeights = { ...DEFAULT_SCORING_WEIGHTS, typeSynergyWeight: 1 };
    const defaultRecs = rankAllLeadPairs(team, NONE, context);
    const customRecs = rankAllLeadPairs(team, NONE, context, customWeights);
    expect(customRecs[0]!.score).not.toBe(defaultRecs[0]!.score);
  });

  it("flags competing speed control when one member wants Trick Room and another wants Tailwind", () => {
    const team = buildTeam();
    team.members[4] = member({ formId: "dondozo-base", abilityId: "unaware", moveIds: ["trick-room", "liquidation"] });
    const score = scoreLeadPair(team, [3, 4], NONE, context); // latios (tailwind) + dondozo (trick-room, just edited in)
    expect(score).not.toBeNull();
    expect(score!.negativeInteractions.some((n) => n.kind === "competing-speed-control")).toBe(true);
  });

  it("suggests a backline from the remaining resolved members only", () => {
    const team = buildTeam();
    const recs = rankAllLeadPairs(team, NONE, context);
    const rec = recs[0]!;
    expect(rec.backline.memberIndexes.length).toBeLessThanOrEqual(2);
    for (const index of rec.backline.memberIndexes) {
      expect(rec.memberIndexes).not.toContain(index);
    }
  });

  it("every curated archetype resolves to real, scorable opponent members", () => {
    const team = buildTeam();
    for (const archetype of ARCHETYPE_FIXTURE) {
      const recs = rankAllLeadPairs(team, { kind: "archetype", archetype }, context);
      expect(recs.length, `archetype ${archetype.id} produced no recommendations`).toBeGreaterThan(0);
    }
  });
});
