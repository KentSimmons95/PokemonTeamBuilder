import { ABILITY_FIXTURE, MOVE_FIXTURE, POKEMON_FORM_FIXTURE, STAT_ALIGNMENT_FIXTURE, TYPE_CHART } from "@pokemon-champions/data";
import type { Ability, Move, PokemonForm, StatAlignment, TeamMember } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { analyzeMatchup } from "../teamMatchup.js";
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

describe("analyzeMatchup", () => {
  it("ranks Garchomp's Earthquake as a top incoming threat against Heatran (4x, Fire/Steel)", () => {
    const my = [member({ formId: "heatran-base", abilityId: "flash-fire", moveIds: ["protect"] })];
    const opponent = [member({ formId: "garchomp-base", abilityId: "rough-skin", moveIds: ["earthquake", "dragon-pulse"] })];

    const result = analyzeMatchup(my, opponent, context);

    expect(result.incomingThreats).toHaveLength(1);
    const heatranThreats = result.incomingThreats[0]!;
    expect(heatranThreats.formId).toBe("heatran-base");
    expect(heatranThreats.threats[0]).toEqual({ attackerMemberIndex: 0, moveId: "earthquake", multiplier: 4 });
  });

  it("computes outgoing coverage symmetrically (my Earthquake is a 4x threat to their Heatran)", () => {
    const my = [member({ formId: "garchomp-base", abilityId: "rough-skin", moveIds: ["earthquake", "dragon-pulse"] })];
    const opponent = [member({ formId: "heatran-base", abilityId: "flash-fire", moveIds: ["protect"] })];

    const result = analyzeMatchup(my, opponent, context);

    expect(result.outgoingCoverage).toHaveLength(1);
    const theirHeatran = result.outgoingCoverage[0]!;
    expect(theirHeatran.formId).toBe("heatran-base");
    expect(theirHeatran.threats[0]).toEqual({ attackerMemberIndex: 0, moveId: "earthquake", multiplier: 4 });
  });

  it("applies the defender's own ability (Levitate blocks Ground entirely)", () => {
    const my = [member({ formId: "latios-base", abilityId: "levitate", moveIds: ["draco-meteor"] })];
    const opponent = [member({ formId: "garchomp-base", abilityId: "rough-skin", moveIds: ["earthquake"] })];

    const result = analyzeMatchup(my, opponent, context);
    expect(result.incomingThreats[0]!.threats[0]!.multiplier).toBe(0);
  });

  it("skips status moves - no multiplier to rank", () => {
    const my = [member({ formId: "heatran-base", moveIds: ["protect"] })];
    const opponent = [member({ formId: "garchomp-base", moveIds: ["protect", "swords-dance"] })];

    const result = analyzeMatchup(my, opponent, context);
    expect(result.incomingThreats[0]!.threats).toEqual([]);
  });

  it("gives an unresolved (blank) roster slot no threats rather than throwing", () => {
    const my = [member({ formId: null, abilityId: null, moveIds: [] })];
    const opponent = [member({ formId: "garchomp-base", moveIds: ["earthquake"] })];

    const result = analyzeMatchup(my, opponent, context);
    expect(result.incomingThreats[0]!.formId).toBeNull();
    expect(result.incomingThreats[0]!.threats).toEqual([]);
  });

  it("sorts threats worst-first across multiple attackers/moves", () => {
    const my = [member({ formId: "heatran-base", abilityId: "flash-fire", moveIds: ["protect"] })];
    const opponent = [
      member({ formId: "garchomp-base", abilityId: "rough-skin", moveIds: ["earthquake", "dragon-pulse"] }),
      member({ formId: "latios-base", abilityId: "levitate", moveIds: ["draco-meteor"] }),
    ];

    const result = analyzeMatchup(my, opponent, context);
    const multipliers = result.incomingThreats[0]!.threats.map((t) => t.multiplier);
    expect(multipliers).toEqual([...multipliers].sort((a, b) => b - a));
  });
});
