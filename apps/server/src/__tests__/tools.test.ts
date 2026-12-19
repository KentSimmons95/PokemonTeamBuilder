import type { BattleRecord, StatAllocation, Team, TeamMember } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import {
  analyzeTeamSynergyTool,
  analyzeTeamTool,
  calculateDamageTool,
  deduceStatPointsTool,
  getLearnsetTool,
  proposeTeamEditTool,
  reviewBattleNotesTool,
  searchPokedexTool,
  suggestLeadsTool,
  validateTeamTool,
} from "../tools/index.js";
import { DEFAULT_REGULATION } from "../lookups.js";

const NEUTRAL_ALLOCATION: StatAllocation = { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 };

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

describe("suggest_leads tool", () => {
  it("ranks lead pairs against an abstract type-core opponent", () => {
    const result = suggestLeadsTool.handler({
      team: buildValidTeam(),
      opponent: { kind: "type-core", types: ["ground"] },
    }) as Array<{ memberIndexes: [number, number]; netScore: number }>;
    expect(result.length).toBeGreaterThan(0);
    expect(result.length).toBeLessThanOrEqual(5);
    // Heatran (index 0, 4x weak to Ground) shouldn't rank as the top lead here.
    expect(result[0]!.memberIndexes).not.toContain(0);
  });

  it("ranks lead pairs against a scouted/partial opposing team", () => {
    const opponentMembers: TeamMember[] = [member({ formId: "garchomp-base", abilityId: "rough-skin", moveIds: ["earthquake"] })];
    const result = suggestLeadsTool.handler({
      team: buildValidTeam(),
      opponent: { kind: "team", members: opponentMembers },
      topN: 3,
    }) as unknown[];
    expect(result).toHaveLength(3);
  });
});

describe("analyze_team_synergy tool", () => {
  it("returns redundantWeaknesses and roleCoverage for a built team", () => {
    const result = analyzeTeamSynergyTool.handler({ team: buildValidTeam() }) as {
      redundantWeaknesses: unknown[];
      roleCoverage: Array<{ tag: string; present: boolean }>;
    };
    expect(Array.isArray(result.redundantWeaknesses)).toBe(true);
    const speedControl = result.roleCoverage.find((entry) => entry.tag === "speed-control");
    expect(speedControl?.present).toBe(true); // fixture team's Latios carries Tailwind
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

describe("propose_team_edit tool", () => {
  it("returns the proposed changes plus the resulting validation, without mutating the input team", () => {
    const team = buildValidTeam();
    const originalItemId = team.members[0].itemId;
    const newMember = member({ formId: "heatran-base", itemId: "choice-scarf" });

    const result = proposeTeamEditTool.handler({
      team,
      summary: "Swap Heatran's item to Choice Scarf",
      changes: [{ memberIndex: 0, newMember }],
    }) as { summary: string; changes: unknown[]; resultingValidation: { valid: boolean } };

    expect(result.summary).toBe("Swap Heatran's item to Choice Scarf");
    expect(result.changes).toHaveLength(1);
    expect(result.resultingValidation.valid).toBe(true);
    // The input team itself must be untouched - propose_team_edit never saves.
    expect(team.members[0].itemId).toBe(originalItemId);
  });

  it("surfaces the resulting validation's issues when the proposed change breaks a rule", () => {
    const team = buildValidTeam();
    // Duplicate species with member 1 (garchomp-base) - a Species Clause violation.
    const newMember = member({ formId: "garchomp-base", itemId: "choice-scarf" });

    const result = proposeTeamEditTool.handler({
      team,
      summary: "Swap Heatran for a second Garchomp",
      changes: [{ memberIndex: 0, newMember }],
    }) as { resultingValidation: { valid: boolean; issues: Array<{ code: string }> } };

    expect(result.resultingValidation.valid).toBe(false);
    expect(result.resultingValidation.issues.some((issue) => issue.code === "species-clause")).toBe(true);
  });

  it("throws for an out-of-range memberIndex", () => {
    const team = buildValidTeam();
    expect(() =>
      proposeTeamEditTool.handler({
        team,
        summary: "Bad index",
        changes: [{ memberIndex: 99, newMember: member({}) }],
      }),
    ).toThrow(/out of range/);
  });

  it("throws for a duplicate memberIndex within one proposal", () => {
    const team = buildValidTeam();
    expect(() =>
      proposeTeamEditTool.handler({
        team,
        summary: "Duplicate index",
        changes: [
          { memberIndex: 0, newMember: member({ itemId: "choice-scarf" }) },
          { memberIndex: 0, newMember: member({ itemId: "leftovers" }) },
        ],
      }),
    ).toThrow(/Duplicate memberIndex/);
  });
});

function battleRecord(overrides: Partial<BattleRecord>): BattleRecord {
  return {
    id: "b1",
    teamId: "team-1",
    versionId: null,
    result: "win",
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("review_battle_notes tool", () => {
  it("computes overall totals and a per-version breakdown", () => {
    const records: BattleRecord[] = [
      battleRecord({ id: "b1", versionId: "v1", result: "win", createdAt: "2026-12-01T00:00:00Z" }),
      battleRecord({ id: "b2", versionId: "v1", result: "loss", createdAt: "2026-12-01T00:01:00Z" }),
      battleRecord({ id: "b3", versionId: "v2", result: "win", createdAt: "2026-12-01T00:02:00Z" }),
    ];

    const result = reviewBattleNotesTool.handler({ battleRecords: records }) as {
      overall: { total: number; wins: number; losses: number };
      byVersion: Record<string, { total: number; wins: number }>;
    };

    expect(result.overall).toMatchObject({ total: 3, wins: 2, losses: 1 });
    expect(result.byVersion.v1).toMatchObject({ total: 2, wins: 1 });
    expect(result.byVersion.v2).toMatchObject({ total: 1, wins: 1 });
  });

  it("groups battles with no version under 'unversioned'", () => {
    const records: BattleRecord[] = [battleRecord({ versionId: null })];
    const result = reviewBattleNotesTool.handler({ battleRecords: records }) as {
      byVersion: Record<string, unknown>;
    };
    expect(result.byVersion.unversioned).toBeDefined();
  });

  it("passes through only records that have notes", () => {
    const records: BattleRecord[] = [
      battleRecord({ id: "b1", notes: "Lost to a Flutter Mane lead" }),
      battleRecord({ id: "b2" }),
    ];
    const result = reviewBattleNotesTool.handler({ battleRecords: records }) as {
      notes: Array<{ notes?: string }>;
    };
    expect(result.notes).toHaveLength(1);
    expect(result.notes[0].notes).toBe("Lost to a Flutter Mane lead");
  });
});

describe("calculate_damage tool", () => {
  const garchomp = {
    formId: "garchomp-base",
    abilityId: "rough-skin",
    itemId: null,
    statAllocation: NEUTRAL_ALLOCATION,
    statAlignmentId: "hardy",
  };
  const heatran = {
    formId: "heatran-base",
    abilityId: "flash-fire",
    itemId: null,
    statAllocation: NEUTRAL_ALLOCATION,
    statAlignmentId: "hardy",
  };

  it("returns a damage range and KO chances for a super-effective hit", () => {
    const result = calculateDamageTool.handler({
      moveId: "earthquake",
      attacker: garchomp,
      defender: heatran,
    }) as {
      damage: { minDamage: number; maxDamage: number; typeEffectivenessMultiplier: number };
      koChances: { summary: string };
      defenderMaxHp: number;
    };

    // Heatran is Fire/Steel - Ground is 2x vs both, so Earthquake quad-hits it.
    expect(result.damage.typeEffectivenessMultiplier).toBe(4);
    expect(result.damage.minDamage).toBeGreaterThan(0);
    expect(result.damage.maxDamage).toBeGreaterThanOrEqual(result.damage.minDamage);
    expect(result.koChances.summary).toMatch(/HKO|OHKO/);
  });

  it("returns zero damage for a move the defender is immune to", () => {
    const latias = {
      formId: "latias-base",
      abilityId: "levitate",
      itemId: null,
      statAllocation: NEUTRAL_ALLOCATION,
      statAlignmentId: "hardy",
    };
    const result = calculateDamageTool.handler({
      moveId: "earthquake",
      attacker: garchomp,
      defender: latias,
    }) as { damage: { minDamage: number; maxDamage: number; typeEffectivenessMultiplier: number } };

    expect(result.damage.typeEffectivenessMultiplier).toBe(0);
    expect(result.damage.minDamage).toBe(0);
    expect(result.damage.maxDamage).toBe(0);
  });

  it("reports a status move as dealing no direct damage instead of crashing", () => {
    const result = calculateDamageTool.handler({
      moveId: "protect",
      attacker: garchomp,
      defender: heatran,
    }) as { result: string };

    expect(result.result).toMatch(/status move/);
  });

  it("throws for an unknown moveId", () => {
    expect(() =>
      calculateDamageTool.handler({ moveId: "not-a-real-move", attacker: garchomp, defender: heatran }),
    ).toThrow(/Unknown moveId/);
  });

  it("throws for an unknown attacker formId", () => {
    expect(() =>
      calculateDamageTool.handler({
        moveId: "earthquake",
        attacker: { ...garchomp, formId: "not-a-real-form" },
        defender: heatran,
      }),
    ).toThrow(/Unknown attacker formId/);
  });

  it("throws for an unknown itemId rather than silently ignoring it", () => {
    expect(() =>
      calculateDamageTool.handler({
        moveId: "earthquake",
        attacker: { ...garchomp, itemId: "not-a-real-item" },
        defender: heatran,
      }),
    ).toThrow(/Unknown attacker itemId/);
  });
});

describe("deduce_stat_points tool", () => {
  const garchomp = {
    formId: "garchomp-base",
    abilityId: "rough-skin",
    itemId: null,
    statAllocation: NEUTRAL_ALLOCATION,
    statAlignmentId: "hardy",
  };
  const heatran = {
    formId: "heatran-base",
    abilityId: "flash-fire",
    itemId: null,
    statAllocation: NEUTRAL_ALLOCATION,
    statAlignmentId: "hardy",
  };

  it("finds a Stat Point range consistent with a real calculate_damage result (round trip)", () => {
    const trueAttacker = { ...garchomp, statAllocation: { ...NEUTRAL_ALLOCATION, attack: 17 } };
    const observed = calculateDamageTool.handler({
      moveId: "earthquake",
      attacker: trueAttacker,
      defender: heatran,
    }) as { damage: { minPercent: number; maxPercent: number } };

    const result = deduceStatPointsTool.handler({
      moveId: "earthquake",
      attacker: garchomp,
      defender: heatran,
      solveFor: "attacker",
      observedMinPercent: observed.damage.minPercent,
      observedMaxPercent: observed.damage.maxPercent,
    }) as { solvedStatKey: string; matchingRange: { min: number; max: number } | null };

    expect(result.solvedStatKey).toBe("attack");
    expect(result.matchingRange).not.toBeNull();
    expect(result.matchingRange!.min).toBeLessThanOrEqual(17);
    expect(result.matchingRange!.max).toBeGreaterThanOrEqual(17);
  });

  it("returns a null matchingRange when the observation is impossible given everything else assumed", () => {
    const result = deduceStatPointsTool.handler({
      moveId: "earthquake",
      attacker: garchomp,
      defender: heatran,
      solveFor: "attacker",
      observedMinPercent: 0.1,
      observedMaxPercent: 0.1,
    }) as { matchingRange: { min: number; max: number } | null };

    // Earthquake is 4x on Heatran - even 0 Attack Stat Points deals more
    // than 0.1% of its HP, so no candidate can match this low an observation.
    expect(result.matchingRange).toBeNull();
  });

  it("throws for a status move", () => {
    expect(() =>
      deduceStatPointsTool.handler({
        moveId: "protect",
        attacker: garchomp,
        defender: heatran,
        solveFor: "attacker",
        observedMinPercent: 10,
        observedMaxPercent: 10,
      }),
    ).toThrow(/status move/);
  });

  it("throws for an unknown moveId", () => {
    expect(() =>
      deduceStatPointsTool.handler({
        moveId: "not-a-real-move",
        attacker: garchomp,
        defender: heatran,
        solveFor: "attacker",
        observedMinPercent: 10,
        observedMaxPercent: 10,
      }),
    ).toThrow(/Unknown moveId/);
  });

  it("throws when observedMinPercent exceeds observedMaxPercent", () => {
    expect(() =>
      deduceStatPointsTool.handler({
        moveId: "earthquake",
        attacker: garchomp,
        defender: heatran,
        solveFor: "attacker",
        observedMinPercent: 50,
        observedMaxPercent: 10,
      }),
    ).toThrow(/observedMinPercent cannot be greater/);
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
