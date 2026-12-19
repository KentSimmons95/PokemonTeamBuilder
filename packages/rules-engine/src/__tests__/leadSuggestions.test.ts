import { ABILITY_FIXTURE, MOVE_FIXTURE, POKEMON_FORM_FIXTURE, STAT_ALIGNMENT_FIXTURE, TYPE_CHART } from "@pokemon-champions/data";
import type { Ability, Move, PokemonForm, StatAlignment, Team, TeamMember } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { suggestLeads } from "../leadSuggestions.js";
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

// Same real seeded roster as teamAnalysis.test.ts: index 0 Heatran (4x weak
// to Ground), 2/3 Latias/Latios (Levitate - immune to Ground), 3 Latios
// also carries Tailwind, 5 Tatsugiri carries Helping Hand.
function buildTeam(): Team {
  return {
    id: "team-1",
    name: "Lead suggestion fixture team",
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

describe("suggestLeads", () => {
  it("type-core mode ranks a pair immune to the opponent's type above a pair with a quad weakness", () => {
    const results = suggestLeads(buildTeam(), { kind: "type-core", types: ["ground"] }, context, 15);
    expect(results.length).toBeGreaterThan(0);

    const top = results[0]!;
    expect(top.memberIndexes).not.toContain(0); // Heatran (4x weak to Ground) shouldn't lead here

    const heatranPair = results.find((candidate) => candidate.memberIndexes.includes(0));
    expect(heatranPair).toBeDefined();
    expect(top.netScore).toBeGreaterThan(heatranPair!.netScore);
  });

  it("team mode (paste-style opponent) ranks the same way via analyzeMatchup", () => {
    const opponentMembers: TeamMember[] = [
      member({ formId: "garchomp-base", abilityId: "rough-skin", moveIds: ["earthquake"] }),
    ];
    const results = suggestLeads(buildTeam(), { kind: "team", members: opponentMembers }, context, 15);
    expect(results.length).toBeGreaterThan(0);

    const top = results[0]!;
    const heatranPair = results.find((candidate) => candidate.memberIndexes.includes(0));
    expect(top.netScore).toBeGreaterThan(heatranPair!.netScore);
  });

  it("surfaces role-tag reasoning for a pair with a tagged move and ability", () => {
    const results = suggestLeads(buildTeam(), { kind: "type-core", types: ["water"] }, context, 15);
    const latiosTatsugiri = results.find(
      (candidate) => candidate.memberIndexes.includes(3) && candidate.memberIndexes.includes(5),
    );
    expect(latiosTatsugiri).toBeDefined();
    expect(new Set(latiosTatsugiri!.roleTags)).toEqual(new Set(["speed-control", "support"]));
    expect(latiosTatsugiri!.reasoning.length).toBeGreaterThanOrEqual(2);
  });

  it("includes the rest of the resolved roster as backline, unranked", () => {
    const results = suggestLeads(buildTeam(), { kind: "type-core", types: ["water"] }, context, 15);
    const candidate = results[0]!;
    const expectedBackline = [0, 1, 2, 3, 4, 5].filter((index) => !candidate.memberIndexes.includes(index));
    expect(candidate.backline.memberIndexes.sort()).toEqual(expectedBackline.sort());
  });

  it("respects topN", () => {
    const results = suggestLeads(buildTeam(), { kind: "type-core", types: ["water"] }, context, 3);
    expect(results).toHaveLength(3);
  });

  it("returns an empty array when fewer than 2 roster slots are resolved", () => {
    const team = buildTeam();
    team.members = [team.members[0]!, { ...team.members[1]!, formId: null }];
    const results = suggestLeads(team, { kind: "type-core", types: ["water"] }, context);
    expect(results).toEqual([]);
  });
});
