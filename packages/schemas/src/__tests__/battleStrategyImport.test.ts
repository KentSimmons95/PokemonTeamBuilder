import { describe, expect, it } from "vitest";
import { BattleStrategyDocumentSchema } from "../battleStrategyDocument.js";
import { EnhancedTeamImportSchema } from "../enhancedTeamImport.js";
import { LeadCombinationSchema, TeamVariationSchema } from "../battleStrategyContent.js";

const MEMBER_REF = { memberIndex: 0, expectedPokemonName: "Torkoal" };

function minimalLeadCombination(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    isPrimary: true,
    leadMembers: [MEMBER_REF, { memberIndex: 1, expectedPokemonName: "Sneasler" }],
    backlineMembers: [{ memberIndex: 2, expectedPokemonName: "Whimsicott" }],
    strategyCategory: "offensive-pressure",
    synergyExplanation: "They work well together.",
    openingPlan: "Lead with pressure.",
    ...overrides,
  };
}

describe("LeadCombinationSchema", () => {
  it("accepts a minimal valid combination and defaults optional arrays", () => {
    const parsed = LeadCombinationSchema.parse(minimalLeadCombination());
    expect(parsed.alternativeMembers).toEqual([]);
    expect(parsed.openingActions).toEqual([]);
    expect(parsed.contingencies).toEqual([]);
  });

  it("parses cleanly without the five optional summary fields (backward compatibility)", () => {
    const parsed = LeadCombinationSchema.parse(minimalLeadCombination());
    expect(parsed.title).toBeUndefined();
    expect(parsed.shortSummary).toBeUndefined();
    expect(parsed.openingSummary).toBeUndefined();
    expect(parsed.goodAgainst).toEqual([]);
    expect(parsed.cautionAgainst).toEqual([]);
  });

  it("accepts the five optional summary fields when present", () => {
    const parsed = LeadCombinationSchema.parse(
      minimalLeadCombination({
        title: "Speed control offense",
        shortSummary: "Tailwind-supported pressure.",
        openingSummary: "Mega Evolve and Tailwind if needed.",
        goodAgainst: ["Balance", "Fast offense"],
        cautionAgainst: ["Trick Room", "Fairy"],
      }),
    );
    expect(parsed.title).toBe("Speed control offense");
    expect(parsed.shortSummary).toBe("Tailwind-supported pressure.");
    expect(parsed.openingSummary).toBe("Mega Evolve and Tailwind if needed.");
    expect(parsed.goodAgainst).toEqual(["Balance", "Fast offense"]);
    expect(parsed.cautionAgainst).toEqual(["Trick Room", "Fairy"]);
  });

  it("accepts a nested contingency and a plannedMegaMember", () => {
    const parsed = LeadCombinationSchema.parse(
      minimalLeadCombination({
        plannedMegaMember: MEMBER_REF,
        contingencies: [{ trigger: "Lead is knocked out", plan: "Fall back to backline." }],
      }),
    );
    expect(parsed.plannedMegaMember).toEqual(MEMBER_REF);
    expect(parsed.contingencies).toHaveLength(1);
  });

  it("rejects a combination missing required narrative fields", () => {
    expect(() => LeadCombinationSchema.parse({ isPrimary: true, leadMembers: [MEMBER_REF], backlineMembers: [MEMBER_REF] })).toThrow();
  });
});

describe("TeamVariationSchema", () => {
  it("accepts a full-team variation", () => {
    expect(() =>
      TeamVariationSchema.parse({
        kind: "full-team",
        name: "Alt build",
        description: "A different take on the same core.",
        showdownText: "Torkoal @ Heat Rock\nAbility: Drought\n- Eruption",
      }),
    ).not.toThrow();
  });

  it("accepts a partial-change variation", () => {
    expect(() =>
      TeamVariationSchema.parse({
        kind: "partial-change",
        name: "Item swap",
        description: "Swap one held item.",
        changes: [{ memberIndex: 3, showdownText: "Sneasler @ White Herb\nAbility: Unburden\n- Dire Claw" }],
      }),
    ).not.toThrow();
  });

  it("rejects a full-team variation with no showdownText", () => {
    expect(() => TeamVariationSchema.parse({ kind: "full-team", name: "x", description: "y" })).toThrow();
  });

  it("rejects a partial-change variation with an empty changes array", () => {
    expect(() => TeamVariationSchema.parse({ kind: "partial-change", name: "x", description: "y", changes: [] })).toThrow();
  });

  it("rejects an unknown kind", () => {
    expect(() => TeamVariationSchema.parse({ kind: "something-else", name: "x", description: "y" })).toThrow();
  });
});

describe("EnhancedTeamImportSchema", () => {
  const MINIMAL = {
    schemaVersion: 1,
    team: { name: "Sun Momentum", regulationId: "regulation-m-d" },
    showdownText: "Torkoal @ Heat Rock\nAbility: Drought\n- Eruption",
    strategy: {
      primaryWinCondition: "Set sun, then sweep.",
      leadCombinations: [minimalLeadCombination()],
    },
  };

  it("accepts a minimal valid envelope", () => {
    expect(() => EnhancedTeamImportSchema.parse(MINIMAL)).not.toThrow();
  });

  it("rejects a non-1 schemaVersion", () => {
    expect(() => EnhancedTeamImportSchema.parse({ ...MINIMAL, schemaVersion: 2 })).toThrow();
  });

  it("rejects a missing primaryWinCondition", () => {
    expect(() =>
      EnhancedTeamImportSchema.parse({ ...MINIMAL, strategy: { ...MINIMAL.strategy, primaryWinCondition: undefined } }),
    ).toThrow();
  });
});

describe("BattleStrategyDocumentSchema", () => {
  it("requires teamId/generatedBy/timestamps on top of StrategyContent", () => {
    const now = new Date().toISOString();
    expect(() =>
      BattleStrategyDocumentSchema.parse({
        teamId: "team-1",
        generatedBy: "external-ai",
        primaryWinCondition: "Set sun, then sweep.",
        createdAt: now,
        updatedAt: now,
      }),
    ).not.toThrow();
  });

  it("rejects a document missing teamId", () => {
    const now = new Date().toISOString();
    expect(() =>
      BattleStrategyDocumentSchema.parse({
        generatedBy: "external-ai",
        primaryWinCondition: "Set sun, then sweep.",
        createdAt: now,
        updatedAt: now,
      }),
    ).toThrow();
  });
});
