import type { EnhancedTeamImport } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { finalizeStrategyContent, parseEnhancedTeamImport } from "../enhancedTeamImport.js";
import { parseShowdownTeamText } from "../teamTextFormat.js";
import {
  WORKED_EXAMPLE_SHOWDOWN_TEXT,
  WORKED_EXAMPLE_TEAM_TEXT_FIXTURES,
  buildWorkedExampleStrategyContent,
} from "./fixtures/battleStrategyWorkedExample.js";

function buildEnvelope(overrides: Partial<EnhancedTeamImport> = {}): EnhancedTeamImport {
  return {
    schemaVersion: 1,
    team: { name: "Sun Momentum", regulationId: "regulation-m-d", description: "Sun core", playstyle: "Weather offense" },
    showdownText: WORKED_EXAMPLE_SHOWDOWN_TEXT,
    strategy: buildWorkedExampleStrategyContent(),
    ...overrides,
  };
}

function members() {
  return parseShowdownTeamText(WORKED_EXAMPLE_SHOWDOWN_TEXT, WORKED_EXAMPLE_TEAM_TEXT_FIXTURES, 6).members;
}

describe("parseEnhancedTeamImport", () => {
  it("parses the worked example", () => {
    const result = parseEnhancedTeamImport(JSON.stringify(buildEnvelope()));
    expect(result.kind).toBe("success");
    if (result.kind === "success") {
      expect(result.envelope.team.name).toBe("Sun Momentum");
      expect(result.envelope.strategy.leadCombinations).toHaveLength(2);
    }
  });

  it("parses the worked example wrapped in a ```json fence", () => {
    const fenced = "```json\n" + JSON.stringify(buildEnvelope()) + "\n```";
    const result = parseEnhancedTeamImport(fenced);
    expect(result.kind).toBe("success");
  });

  it("parses the worked example wrapped in a plain ``` fence (no language tag)", () => {
    const fenced = "```\n" + JSON.stringify(buildEnvelope()) + "\n```";
    const result = parseEnhancedTeamImport(fenced);
    expect(result.kind).toBe("success");
  });

  it("falls through as not-enhanced for plain text with no schemaVersion key", () => {
    expect(parseEnhancedTeamImport("Torkoal @ Heat Rock\n- Eruption").kind).toBe("not-enhanced");
  });

  it("falls through as not-enhanced for plain Team-shaped JSON", () => {
    expect(parseEnhancedTeamImport(JSON.stringify({ id: "t1", name: "x", members: [] })).kind).toBe("not-enhanced");
  });

  it("reports unsupported-version instead of falling back, for a future schema version", () => {
    const result = parseEnhancedTeamImport(JSON.stringify(buildEnvelope({ schemaVersion: 2 as 1 })));
    expect(result).toEqual({ kind: "unsupported-version", version: 2 });
  });

  it("reports invalid with an actionable error instead of falling back, for a broken enhanced import", () => {
    const broken = { schemaVersion: 1, team: { name: "x" } };
    const result = parseEnhancedTeamImport(JSON.stringify(broken));
    expect(result.kind).toBe("invalid");
    if (result.kind === "invalid") {
      expect(result.error.length).toBeGreaterThan(0);
    }
  });
});

describe("finalizeStrategyContent", () => {
  it("preserves unique, externally-supplied lead ids and resolves matchup references through them", () => {
    const { content, warnings } = finalizeStrategyContent(buildWorkedExampleStrategyContent(), members());
    expect(content.leadCombinations[0]!.id).toBe("sun-lead-primary");
    expect(content.leadCombinations[1]!.id).toBe("speed-control-alt");
    expect(content.matchups[0]!.recommendedLeadId).toBe("speed-control-alt");
    expect(content.matchups[1]!.recommendedLeadId).toBe("sun-lead-primary");
    expect(warnings).toEqual([]);
  });

  it("regenerates duplicate lead ids and clears/warns on matchup references to them", () => {
    const strategy = buildWorkedExampleStrategyContent();
    strategy.leadCombinations[1]!.id = "sun-lead-primary"; // duplicate of leadCombinations[0]
    const { content, warnings } = finalizeStrategyContent(strategy, members());
    expect(content.leadCombinations[0]!.id).not.toBe(content.leadCombinations[1]!.id);
    expect(content.matchups.some((m) => m.recommendedLeadId === null)).toBe(true);
    expect(warnings.length).toBeGreaterThan(0);
  });

  it("regenerates a missing lead id and keeps matchups referencing an untouched id resolvable", () => {
    const strategy = buildWorkedExampleStrategyContent();
    delete strategy.leadCombinations[0]!.id;
    const { content } = finalizeStrategyContent(strategy, members());
    expect(content.leadCombinations[0]!.id).toBeTruthy();
    expect(content.matchups[0]!.recommendedLeadId).toBe("speed-control-alt");
  });

  it("populates a buildFingerprint on every member reference", () => {
    const { content } = finalizeStrategyContent(buildWorkedExampleStrategyContent(), members());
    expect(content.leadCombinations[0]!.leadMembers[0]!.buildFingerprint).toBeTruthy();
    expect(content.threats[0]!.defensiveAnswers[0]!.buildFingerprint).toBeTruthy();
  });

  it("fills in missing ids on matchups/threats/variations/contingencies", () => {
    const { content } = finalizeStrategyContent(buildWorkedExampleStrategyContent(), members());
    expect(content.matchups[0]!.id).toBeTruthy();
    expect(content.threats[0]!.id).toBeTruthy();
    expect(content.variations[0]!.id).toBeTruthy();
    expect(content.leadCombinations[0]!.contingencies[0]!.id).toBeTruthy();
  });
});
