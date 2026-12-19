import { ABILITY_FIXTURE, MOVE_FIXTURE, POKEMON_FORM_FIXTURE, STAT_ALIGNMENT_FIXTURE, TYPE_CHART } from "@pokemon-champions/data";
import type { Ability, Move, PokemonForm, StatAlignment, Team, TeamMember } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { analyzeTeamSynergy } from "../teamSynergy.js";
import type { TeamAnalysisContext } from "../teamAnalysis.js";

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

function buildTeam(members: TeamMember[]): Team {
  return {
    id: "team-1",
    name: "Synergy fixture team",
    regulationId: "regulation-m-d",
    members,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

describe("analyzeTeamSynergy", () => {
  it("flags a 4x weakness shared by 3 members as one redundantWeaknesses entry", () => {
    // Heatran (Fire/Steel) and two other members forced to share a real 4x
    // Ground weakness by giving them Flash Fire's non-Ground-related
    // immunity profile replaced with a plain Fire/Steel-adjacent typing -
    // reuse Heatran three times (same real 4x Ground weakness each).
    const team = buildTeam([
      member({ formId: "heatran-base", abilityId: "flash-fire" }),
      member({ formId: "heatran-base", abilityId: "flash-fire" }),
      member({ formId: "heatran-base", abilityId: "flash-fire" }),
    ]);

    const { redundantWeaknesses } = analyzeTeamSynergy(team, context);
    const ground = redundantWeaknesses.find((entry) => entry.attackingType === "ground" && entry.multiplier === 4);
    expect(ground).toBeDefined();
    expect(ground!.affectedMemberIndexes).toEqual([0, 1, 2]);
  });

  it("does not flag a weakness shared by only one member", () => {
    const team = buildTeam([
      member({ formId: "heatran-base", abilityId: "flash-fire" }),
      member({ formId: "dondozo-base", abilityId: "unaware", moveIds: ["liquidation"] }),
    ]);
    const { redundantWeaknesses } = analyzeTeamSynergy(team, context);
    expect(redundantWeaknesses.find((entry) => entry.attackingType === "ground")).toBeUndefined();
  });

  it("sorts 4x groups before 2x groups", () => {
    const team = buildTeam([
      member({ formId: "heatran-base", abilityId: "flash-fire" }), // 4x ground, 2x water
      member({ formId: "heatran-base", abilityId: "flash-fire" }),
      member({ formId: "garchomp-base", abilityId: "rough-skin", moveIds: ["earthquake"] }), // 2x water too (dragon/ground)
    ]);
    const { redundantWeaknesses } = analyzeTeamSynergy(team, context);
    const multipliers = redundantWeaknesses.map((entry) => entry.multiplier);
    expect(multipliers[0]).toBe(4);
    expect(multipliers).toEqual([...multipliers].sort((a, b) => b - a));
  });

  it("marks a role tag present when a resolved member carries it, and lists which member", () => {
    const team = buildTeam([
      member({ formId: "latios-base", abilityId: "levitate", moveIds: ["draco-meteor", "tailwind"] }),
      member({ formId: "heatran-base", abilityId: "flash-fire", moveIds: ["protect"] }),
    ]);
    const { roleCoverage } = analyzeTeamSynergy(team, context);
    const speedControl = roleCoverage.find((entry) => entry.tag === "speed-control");
    expect(speedControl?.present).toBe(true);
    expect(speedControl?.memberIndexes).toEqual([0]);
  });

  it("marks a role tag absent when no resolved member carries it", () => {
    const team = buildTeam([member({ formId: "heatran-base", abilityId: "flash-fire", moveIds: ["protect"] })]);
    const { roleCoverage } = analyzeTeamSynergy(team, context);
    const redirection = roleCoverage.find((entry) => entry.tag === "redirection");
    expect(redirection?.present).toBe(false);
    expect(redirection?.memberIndexes).toEqual([]);
  });

  it("ignores blank roster slots for both weaknesses and role coverage", () => {
    const team = buildTeam([
      member({ formId: null, abilityId: null, moveIds: [] }),
      member({ formId: "heatran-base", abilityId: "flash-fire", moveIds: ["protect"] }),
    ]);
    const { redundantWeaknesses, roleCoverage } = analyzeTeamSynergy(team, context);
    expect(redundantWeaknesses).toEqual([]);
    const support = roleCoverage.find((entry) => entry.tag === "support");
    expect(support?.memberIndexes).toEqual([1]);
  });
});
