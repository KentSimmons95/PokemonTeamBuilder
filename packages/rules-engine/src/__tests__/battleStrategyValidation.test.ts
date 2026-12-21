import {
  ABILITY_FIXTURE,
  ARCHETYPE_FIXTURE,
  ITEM_FIXTURE,
  LEARNSET_FIXTURE,
  MOVE_FIXTURE,
  POKEMON_FORM_FIXTURE,
  REGULATION_ELIGIBILITY_FIXTURE,
  REGULATION_FIXTURE,
  STAT_ALIGNMENT_FIXTURE,
  TYPE_CHART,
} from "@pokemon-champions/data";
import type { Ability, Item, Learnset, Move, PokemonForm, RegulationEligibility, StatAlignment, TeamMember } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { computeMemberBuildFingerprint, getBroughtCounts, validateStrategyContent } from "../battleStrategyValidation.js";
import { finalizeStrategyContent } from "../enhancedTeamImport.js";
import type { TeamAnalysisContext } from "../teamAnalysis.js";
import { parseShowdownTeamText } from "../teamTextFormat.js";
import { type TeamValidationContext, validateTeam } from "../teamValidation.js";
import {
  WORKED_EXAMPLE_SHOWDOWN_TEXT,
  WORKED_EXAMPLE_TEAM_TEXT_FIXTURES,
  buildWorkedExampleStrategyContent,
} from "./fixtures/battleStrategyWorkedExample.js";

const regulation = REGULATION_FIXTURE[0];
if (!regulation) throw new Error("fixture missing regulation-m-d");

const formsById: Record<string, PokemonForm> = Object.fromEntries(POKEMON_FORM_FIXTURE.map((f) => [f.id, f]));
const movesById: Record<string, Move> = Object.fromEntries(MOVE_FIXTURE.map((m) => [m.id, m]));
const statAlignmentsById: Record<string, StatAlignment> = Object.fromEntries(STAT_ALIGNMENT_FIXTURE.map((a) => [a.id, a]));
const abilitiesById: Record<string, Ability> = Object.fromEntries(ABILITY_FIXTURE.map((a) => [a.id, a]));
const itemsById: Record<string, Item> = Object.fromEntries(ITEM_FIXTURE.map((i) => [i.id, i]));
const eligibilityByFormId: Record<string, RegulationEligibility> = Object.fromEntries(
  REGULATION_ELIGIBILITY_FIXTURE.filter((e) => e.regulationId === regulation.id).map((e) => [e.formId, e]),
);
const learnsetsByFormId: Record<string, Learnset> = Object.fromEntries(LEARNSET_FIXTURE.map((l) => [l.formId, l]));

const analysisContext: TeamAnalysisContext = { formsById, movesById, statAlignmentsById, abilitiesById, itemsById, typeChart: TYPE_CHART };
const teamValidationContext: TeamValidationContext = { regulation, formsById, itemsById, eligibilityByFormId, learnsetsByFormId };

function members(): TeamMember[] {
  return parseShowdownTeamText(WORKED_EXAMPLE_SHOWDOWN_TEXT, WORKED_EXAMPLE_TEAM_TEXT_FIXTURES, 6).members;
}

function finalizedContent() {
  return finalizeStrategyContent(buildWorkedExampleStrategyContent(), members()).content;
}

describe("getBroughtCounts", () => {
  it("derives 2 leads + 2 backline for Regulation M-D (doubles, bring 4)", () => {
    expect(getBroughtCounts(regulation)).toEqual({ leadCount: 2, backlineCount: 2 });
  });

  it("derives 1 lead + 2 backline for a hypothetical singles, bring-3 regulation", () => {
    expect(getBroughtCounts({ ...regulation, battleFormat: "singles", bringCount: 3 })).toEqual({ leadCount: 1, backlineCount: 2 });
  });
});

describe("validateStrategyContent - worked example", () => {
  it("passes full team legality via validateTeam", () => {
    const team = {
      id: "team-1",
      name: "Sun Momentum",
      regulationId: regulation.id,
      members: members(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const result = validateTeam(team, teamValidationContext);
    expect(result.valid).toBe(true);
    // Carrying two Mega-capable roster members is legal (an info note, not
    // an error) as long as no single battle plan brings both.
    expect(result.issues.filter((i) => i.severity === "error")).toEqual([]);
  });

  it("produces zero errors for the fully legal, finalized strategy content", () => {
    const result = validateStrategyContent(finalizedContent(), members(), regulation, analysisContext, ARCHETYPE_FIXTURE);
    expect(result.issues.filter((i) => i.severity === "error")).toEqual([]);
  });
});

describe("validateStrategyContent - invalid roster references", () => {
  it("flags a memberIndex out of range", () => {
    const content = finalizedContent();
    content.threats[0]!.defensiveAnswers[0]!.memberIndex = 99;
    const result = validateStrategyContent(content, members(), regulation, analysisContext, ARCHETYPE_FIXTURE);
    expect(result.issues.some((i) => i.code === "invalid-member-reference")).toBe(true);
  });

  it("flags a stale reference when the expected species no longer matches", () => {
    const content = finalizedContent();
    content.leadCombinations[0]!.leadMembers[0]!.expectedPokemonName = "Garchomp";
    const result = validateStrategyContent(content, members(), regulation, analysisContext, ARCHETYPE_FIXTURE);
    expect(result.issues.some((i) => i.code === "stale-member-reference")).toBe(true);
  });

  it("flags duplicate member selections within one lead combination", () => {
    const content = finalizedContent();
    content.leadCombinations[0]!.backlineMembers[0]!.memberIndex = content.leadCombinations[0]!.leadMembers[0]!.memberIndex;
    const result = validateStrategyContent(content, members(), regulation, analysisContext, ARCHETYPE_FIXTURE);
    expect(result.issues.some((i) => i.code === "duplicate-member-in-combination")).toBe(true);
  });

  it("flags a plan whose lead/backline counts don't match the regulation", () => {
    const content = finalizedContent();
    content.leadCombinations[0]!.backlineMembers.pop();
    const result = validateStrategyContent(content, members(), regulation, analysisContext, ARCHETYPE_FIXTURE);
    expect(result.issues.some((i) => i.code === "wrong-brought-count")).toBe(true);
  });
});

describe("validateStrategyContent - Mega Evolution plans", () => {
  it("flags ambiguous-mega-evolution when a plan brings both Mega-capable members with no plannedMegaMember", () => {
    const content = finalizedContent();
    const plan = content.leadCombinations[0]!;
    plan.backlineMembers[1] = { memberIndex: 5, expectedPokemonName: "Mega Latias" }; // now brings both CharizardY(1) and Latias(5)
    plan.plannedMegaMember = null;
    const result = validateStrategyContent(content, members(), regulation, analysisContext, ARCHETYPE_FIXTURE);
    expect(result.issues.some((i) => i.code === "ambiguous-mega-evolution")).toBe(true);
  });

  it("flags ambiguous-mega-evolution even when plannedMegaMember is set, if another Mega-capable member is also brought", () => {
    const content = finalizedContent();
    const plan = content.leadCombinations[0]!;
    plan.backlineMembers[1] = { memberIndex: 5, expectedPokemonName: "Mega Latias" };
    // plannedMegaMember still points at Charizard Y (index 1) - Latias (5) is the other, undeclared Mega.
    const result = validateStrategyContent(content, members(), regulation, analysisContext, ARCHETYPE_FIXTURE);
    expect(result.issues.some((i) => i.code === "ambiguous-mega-evolution")).toBe(true);
  });

  it("flags invalid-planned-mega when plannedMegaMember isn't actually Mega-capable", () => {
    const content = finalizedContent();
    content.leadCombinations[0]!.plannedMegaMember = { memberIndex: 0, expectedPokemonName: "Torkoal" };
    const result = validateStrategyContent(content, members(), regulation, analysisContext, ARCHETYPE_FIXTURE);
    expect(result.issues.some((i) => i.code === "invalid-planned-mega")).toBe(true);
  });

  it("flags invalid-planned-mega when plannedMegaMember isn't one of this plan's own brought members", () => {
    const content = finalizedContent();
    // Latias (index 5) is a real Mega-capable member, but not brought by leadCombinations[0].
    content.leadCombinations[0]!.plannedMegaMember = { memberIndex: 5, expectedPokemonName: "Mega Latias" };
    const result = validateStrategyContent(content, members(), regulation, analysisContext, ARCHETYPE_FIXTURE);
    expect(result.issues.some((i) => i.code === "invalid-planned-mega")).toBe(true);
  });
});

describe("validateStrategyContent - opening actions", () => {
  it("flags an opening action naming a move the Pokemon doesn't actually have", () => {
    const content = finalizedContent();
    content.leadCombinations[0]!.openingActions[0]!.moveName = "Hydro Pump";
    const result = validateStrategyContent(content, members(), regulation, analysisContext, ARCHETYPE_FIXTURE);
    expect(result.issues.some((i) => i.code === "opening-action-move-not-equipped")).toBe(true);
  });
});

describe("validateStrategyContent - staleness is scoped per reference", () => {
  it("flags only the entries referencing a changed member, leaving unrelated entries untouched", () => {
    const content = finalizedContent();
    const team = members();
    // Change Sneasler's (index 3) ability after the strategy was finalized.
    team[3] = { ...team[3]!, abilityId: "pressure" };

    const result = validateStrategyContent(content, team, regulation, analysisContext, ARCHETYPE_FIXTURE);
    const staleIssues = result.issues.filter((i) => i.code === "build-changed-since-strategy");

    // Sneasler (member 3) is referenced by leadCombinations[0].leadMembers,
    // leadCombinations[0].openingActions, and threats[0].defensiveAnswers -
    // all three should flag. Nothing referencing a different, unchanged
    // member (e.g. threats[1], which only references Latias/index 5)
    // should flag.
    expect(staleIssues.some((i) => i.path.join(".").includes("leadCombinations.0.leadMembers"))).toBe(true);
    expect(staleIssues.some((i) => i.path.join(".").includes("threats.0"))).toBe(true);
    expect(staleIssues.some((i) => i.path.join(".").includes("threats.1"))).toBe(false);
  });

  it("re-saving one lead combination's own references clears only that combination's staleness", () => {
    const content = finalizedContent();
    const team = members();
    team[3] = { ...team[3]!, abilityId: "pressure" };

    // Simulate "editing" leadCombinations[0] by re-finalizing just its own
    // member references against the now-current team - the shared helper
    // used by the real edit flow would do the same, scoped to one entry.
    content.leadCombinations[0]!.leadMembers = content.leadCombinations[0]!.leadMembers.map((ref) =>
      ref.memberIndex === 3 ? { ...ref, buildFingerprint: computeMemberBuildFingerprint(team[3]!) } : ref,
    );

    const result = validateStrategyContent(content, team, regulation, analysisContext, ARCHETYPE_FIXTURE);
    const staleIssues = result.issues.filter((i) => i.code === "build-changed-since-strategy");

    // leadCombinations[0]'s own lead-member reference is now fresh...
    expect(staleIssues.some((i) => i.path.join(".") === "leadCombinations.0.leadMembers.1.buildFingerprint")).toBe(false);
    // ...but threats[0], which independently references the same member 3,
    // was never touched and must still flag - proving one entry's edit
    // can't silently clear an unrelated entry's staleness.
    expect(staleIssues.some((i) => i.path.join(".").includes("threats.0"))).toBe(true);
  });
});

describe("import pipeline - duplicate held items", () => {
  it("surfaces an item-clause error when two roster members share a held item", () => {
    const duplicateItemText = WORKED_EXAMPLE_SHOWDOWN_TEXT.replace("Regieleki @ Choice Scarf", "Regieleki @ Heat Rock");
    const brokenMembers = parseShowdownTeamText(duplicateItemText, WORKED_EXAMPLE_TEAM_TEXT_FIXTURES, 6).members;
    const team = {
      id: "team-1",
      name: "Broken team",
      regulationId: regulation.id,
      members: brokenMembers,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const result = validateTeam(team, teamValidationContext);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === "item-clause")).toBe(true);
  });
});
