import { ABILITY_FIXTURE, MOVE_FIXTURE, POKEMON_FORM_FIXTURE, STAT_ALIGNMENT_FIXTURE, TYPE_CHART } from "@pokemon-champions/data";
import type { Ability, Move, PokemonForm, StatAlignment, Team, TeamMember } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { analyzeTeamDefense, analyzeTeamOffense, rankTeamSpeed, type TeamAnalysisContext } from "../teamAnalysis.js";

const formsById: Record<string, PokemonForm> = Object.fromEntries(POKEMON_FORM_FIXTURE.map((f) => [f.id, f]));
const movesById: Record<string, Move> = Object.fromEntries(MOVE_FIXTURE.map((m) => [m.id, m]));
const statAlignmentsById: Record<string, StatAlignment> = Object.fromEntries(
  STAT_ALIGNMENT_FIXTURE.map((a) => [a.id, a]),
);
const abilitiesById: Record<string, Ability> = Object.fromEntries(ABILITY_FIXTURE.map((a) => [a.id, a]));

const context: TeamAnalysisContext = { formsById, movesById, statAlignmentsById, abilitiesById, typeChart: TYPE_CHART };

function member(overrides: Partial<TeamMember>): TeamMember {
  return {
    formId: "heatran-base",
    itemId: null,
    abilityId: "flash-fire",
    statAlignmentId: "hardy",
    statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 },
    moveIds: ["protect"],
    ...overrides,
  };
}

// Real seeded species/moves from packages/data, not synthetic fixtures -
// Latios gets a few Speed points to break its base-speed tie with Latias.
function buildTeam(): Team {
  return {
    id: "team-1",
    name: "Analysis fixture team",
    regulationId: "regulation-m-d",
    members: [
      member({ formId: "heatran-base", moveIds: ["earth-power", "flash-cannon", "earthquake", "protect"] }),
      member({ formId: "garchomp-base", abilityId: "rough-skin", moveIds: ["earthquake", "dragon-pulse"] }),
      member({ formId: "latias-base", abilityId: "levitate", moveIds: ["dragon-pulse", "icy-wind"] }),
      member({
        formId: "latios-base",
        abilityId: "levitate",
        moveIds: ["draco-meteor", "tailwind"],
        statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 4 },
      }),
      member({ formId: "dondozo-base", abilityId: "unaware", moveIds: ["liquidation", "heavy-slam"] }),
      member({ formId: "tatsugiri-base", abilityId: "commander", moveIds: ["helping-hand", "taunt"] }),
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

describe("analyzeTeamDefense", () => {
  it("computes Heatran's real 4x Ground / 2x Water weaknesses from its Fire/Steel typing", () => {
    const [heatran] = analyzeTeamDefense(buildTeam(), context);
    expect(heatran?.effectivenessByAttackingType.ground).toBe(4);
    expect(heatran?.effectivenessByAttackingType.water).toBe(2);
  });

  it("defaults to neutral (1x everywhere) for an unknown form id rather than throwing", () => {
    const team = buildTeam();
    team.members[0] = member({ formId: "no-such-form" });
    const [profile] = analyzeTeamDefense(team, context);
    expect(profile?.effectivenessByAttackingType.ground).toBe(1);
  });

  it("applies Flash Fire's Fire immunity for Heatran (would otherwise be 2x)", () => {
    const [heatran] = analyzeTeamDefense(buildTeam(), context);
    expect(heatran?.effectivenessByAttackingType.fire).toBe(0);
  });

  it("applies Levitate's Ground immunity for Latias/Latios (would otherwise be neutral or worse)", () => {
    const [, , latias, latios] = analyzeTeamDefense(buildTeam(), context);
    expect(latias?.effectivenessByAttackingType.ground).toBe(0);
    expect(latios?.effectivenessByAttackingType.ground).toBe(0);
  });

  it("does not apply a type-immunity effect belonging to a different ability (Garchomp's Rough Skin)", () => {
    const [, garchomp] = analyzeTeamDefense(buildTeam(), context);
    expect(garchomp?.effectivenessByAttackingType.ice).toBe(4);
  });

  it("defaults to neutral (1x everywhere) for a blank roster slot rather than throwing", () => {
    const team = buildTeam();
    team.members[0] = {
      formId: null,
      itemId: null,
      abilityId: null,
      statAlignmentId: null,
      statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 },
      moveIds: [],
    };
    const [profile] = analyzeTeamDefense(team, context);
    expect(profile?.formId).toBeNull();
    expect(profile?.effectivenessByAttackingType.ground).toBe(1);
  });
});

describe("analyzeTeamOffense", () => {
  it("finds every move that best-covers Steel-type defenders", () => {
    const result = analyzeTeamOffense(buildTeam(), context);
    const steel = result.find((entry) => entry.defendingType === "steel");
    expect(steel?.bestMultiplier).toBe(2);
    expect(steel?.achievedBy).toEqual(
      expect.arrayContaining([
        { memberIndex: 0, moveId: "earth-power" },
        { memberIndex: 0, moveId: "earthquake" },
        { memberIndex: 1, moveId: "earthquake" },
      ]),
    );
  });

  it("reports zero coverage when every damaging move is immune against that type", () => {
    const team = buildTeam();
    team.members = [member({ formId: "garchomp-base", moveIds: ["earthquake"] })];
    const result = analyzeTeamOffense(team, context);
    const flying = result.find((entry) => entry.defendingType === "flying");
    expect(flying?.bestMultiplier).toBe(0);
    expect(flying?.achievedBy).toEqual([]);
  });
});

describe("rankTeamSpeed", () => {
  it("orders members fastest-first by default", () => {
    const ranked = rankTeamSpeed(buildTeam(), context);
    const speeds = ranked.map((entry) => entry.speed);
    expect(speeds).toEqual([...speeds].sort((a, b) => b - a));
  });

  it("reverses order under Trick Room", () => {
    const team = buildTeam();
    const normal = rankTeamSpeed(team, context);
    const trickRoom = rankTeamSpeed(team, context, { trickRoom: true });
    expect(trickRoom.map((e) => e.memberIndex)).toEqual([...normal.map((e) => e.memberIndex)].reverse());
  });

  it("doubles every member's speed under Tailwind", () => {
    const team = buildTeam();
    const normal = rankTeamSpeed(team, context);
    const tailwind = rankTeamSpeed(team, context, { tailwind: true });
    const bySpeed = new Map(tailwind.map((e) => [e.memberIndex, e.speed]));
    for (const entry of normal) {
      expect(bySpeed.get(entry.memberIndex)).toBe(entry.speed * 2);
    }
  });

  it("gives a blank roster slot speed 0 rather than throwing", () => {
    const team = buildTeam();
    team.members[0] = {
      formId: null,
      itemId: null,
      abilityId: null,
      statAlignmentId: null,
      statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 },
      moveIds: [],
    };
    const ranked = rankTeamSpeed(team, context);
    const blank = ranked.find((entry) => entry.formId === null);
    expect(blank?.speed).toBe(0);
  });
});
