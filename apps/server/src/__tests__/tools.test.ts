import type { Team, TeamMember } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { analyzeTeamTool, getLearnsetTool, searchPokedexTool, validateTeamTool } from "../tools/index.js";
import { DEFAULT_REGULATION } from "../lookups.js";

function member(overrides: Partial<TeamMember>): TeamMember {
  return {
    formId: "heatran-base",
    itemId: null,
    abilityId: "flash-fire",
    statAlignmentId: "neutral",
    statAllocation: { hp: 4, attack: 32, defense: 0, specialAttack: 0, specialDefense: 0, speed: 30 },
    moveIds: ["protect", "earth-power"],
    ...overrides,
  };
}

function buildValidTeam(): Team {
  return {
    id: "team-1",
    name: "Fixture team",
    regulationId: DEFAULT_REGULATION.id,
    members: [
      member({ formId: "heatran-base", itemId: "leftovers", moveIds: ["protect", "earth-power", "flash-cannon", "earthquake"] }),
      member({ formId: "garchomp-base", itemId: "choice-band", abilityId: "rough-skin", moveIds: ["earthquake", "dragon-pulse"] }),
      member({ formId: "latias-base", itemId: "assault-vest", abilityId: "levitate", moveIds: ["dragon-pulse", "icy-wind"] }),
      member({ formId: "latios-base", itemId: "choice-specs", abilityId: "levitate", moveIds: ["draco-meteor", "tailwind"] }),
      member({ formId: "dondozo-base", itemId: "focus-sash", abilityId: "unaware", moveIds: ["liquidation", "heavy-slam"] }),
      member({ formId: "tatsugiri-base", itemId: null, abilityId: "commander", moveIds: ["helping-hand", "taunt"] }),
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

describe("validate_team tool", () => {
  it("reports a legal team as valid", () => {
    const result = validateTeamTool.handler({ team: buildValidTeam() }) as { valid: boolean };
    expect(result.valid).toBe(true);
  });

  it("flags a Species Clause violation", () => {
    const team = buildValidTeam();
    team.members[1] = member({ formId: "heatran-base", itemId: "choice-band" });
    const result = validateTeamTool.handler({ team }) as { valid: boolean; issues: Array<{ code: string }> };
    expect(result.valid).toBe(false);
    expect(result.issues.some((issue) => issue.code === "species-clause")).toBe(true);
  });
});

describe("analyze_team tool", () => {
  it("returns a defense/offense/speed breakdown for each roster member", () => {
    const result = analyzeTeamTool.handler({ team: buildValidTeam() }) as {
      defense: unknown[];
      offense: unknown[];
      speed: unknown[];
    };
    expect(result.defense).toHaveLength(6);
    expect(result.offense).toHaveLength(18);
    expect(result.speed).toHaveLength(6);
  });
});

describe("search_pokedex tool", () => {
  it("finds Garchomp by a partial, case-insensitive name", () => {
    const result = searchPokedexTool.handler({ query: "garch" }) as Array<{ pokemonId: string }>;
    expect(result.some((entry) => entry.pokemonId === "garchomp")).toBe(true);
  });

  it("returns no matches for a nonsense query", () => {
    const result = searchPokedexTool.handler({ query: "zzzznotarealname" }) as unknown[];
    expect(result).toHaveLength(0);
  });
});

describe("get_learnset tool", () => {
  it("returns Garchomp's real learnset with resolved move names", () => {
    const result = getLearnsetTool.handler({ formId: "garchomp-base" }) as {
      moves: Array<{ moveId: string; name: string }>;
    };
    expect(result.moves.some((move) => move.moveId === "earthquake")).toBe(true);
    expect(result.moves.every((move) => typeof move.name === "string")).toBe(true);
  });

  it("returns an error for an unknown form id", () => {
    const result = getLearnsetTool.handler({ formId: "not-a-real-form" }) as { error?: string };
    expect(result.error).toBeDefined();
  });
});
